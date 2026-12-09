"use client";

import { useEffect, useRef } from "react";

/**
 * Green ink in the site's theme colors that follows the mouse, drawn with a small WebGL fluid simulation
 * (the stable-fluids method popularized by Pavel Dobryakov's WebGL Fluid Simulation, MIT).
 *
 * It sits behind the page content and never blocks clicks. To keep it light:
 * - it is off for reduced motion, touch screens, and browsers without WebGL2,
 * - it only runs while the mouse is moving, then stops after the ink fades.
 */

const SIM_RES = 128;
const DYE_RES = 1024;
const PRESSURE_ITERATIONS = 20;
const CURL = 30;
const VELOCITY_DISSIPATION = 2;
const DYE_DISSIPATION = 3.5;
const PRESSURE = 0.8;
const SPLAT_RADIUS = 0.12;
const SPLAT_FORCE = 4000;
const IDLE_MS = 5000;

const VERT = `#version 300 es
precision highp float;
in vec2 aPosition;
out vec2 vUv; out vec2 vL; out vec2 vR; out vec2 vT; out vec2 vB;
uniform vec2 texelSize;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  vL = vUv - vec2(texelSize.x, 0.0);
  vR = vUv + vec2(texelSize.x, 0.0);
  vT = vUv + vec2(0.0, texelSize.y);
  vB = vUv - vec2(0.0, texelSize.y);
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

const HEAD = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv; in vec2 vL; in vec2 vR; in vec2 vT; in vec2 vB;
out vec4 fragColor;
`;

const FRAG = {
  splat: `${HEAD}
uniform sampler2D uTarget; uniform float aspectRatio; uniform vec3 color; uniform vec2 point; uniform float radius;
void main() {
  vec2 p = vUv - point; p.x *= aspectRatio;
  vec3 splat = exp(-dot(p, p) / radius) * color;
  fragColor = vec4(texture(uTarget, vUv).xyz + splat, 1.0);
}`,
  advection: `${HEAD}
uniform sampler2D uVelocity; uniform sampler2D uSource; uniform vec2 texelSize; uniform float dt; uniform float dissipation;
void main() {
  vec2 coord = vUv - dt * texture(uVelocity, vUv).xy * texelSize;
  fragColor = texture(uSource, coord) / (1.0 + dissipation * dt);
}`,
  divergence: `${HEAD}
uniform sampler2D uVelocity;
void main() {
  float L = texture(uVelocity, vL).x; float R = texture(uVelocity, vR).x;
  float T = texture(uVelocity, vT).y; float B = texture(uVelocity, vB).y;
  vec2 C = texture(uVelocity, vUv).xy;
  if (vL.x < 0.0) L = -C.x; if (vR.x > 1.0) R = -C.x;
  if (vT.y > 1.0) T = -C.y; if (vB.y < 0.0) B = -C.y;
  fragColor = vec4(0.5 * (R - L + T - B), 0.0, 0.0, 1.0);
}`,
  curl: `${HEAD}
uniform sampler2D uVelocity;
void main() {
  float L = texture(uVelocity, vL).y; float R = texture(uVelocity, vR).y;
  float T = texture(uVelocity, vT).x; float B = texture(uVelocity, vB).x;
  fragColor = vec4(0.5 * (R - L - T + B), 0.0, 0.0, 1.0);
}`,
  vorticity: `${HEAD}
uniform sampler2D uVelocity; uniform sampler2D uCurl; uniform float curl; uniform float dt;
void main() {
  float L = texture(uCurl, vL).x; float R = texture(uCurl, vR).x;
  float T = texture(uCurl, vT).x; float B = texture(uCurl, vB).x;
  float C = texture(uCurl, vUv).x;
  vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
  force /= length(force) + 0.0001;
  force *= curl * C; force.y *= -1.0;
  vec2 vel = texture(uVelocity, vUv).xy + force * dt;
  fragColor = vec4(clamp(vel, -1000.0, 1000.0), 0.0, 1.0);
}`,
  pressure: `${HEAD}
uniform sampler2D uPressure; uniform sampler2D uDivergence;
void main() {
  float L = texture(uPressure, vL).x; float R = texture(uPressure, vR).x;
  float T = texture(uPressure, vT).x; float B = texture(uPressure, vB).x;
  float div = texture(uDivergence, vUv).x;
  fragColor = vec4((L + R + B + T - div) * 0.25, 0.0, 0.0, 1.0);
}`,
  gradient: `${HEAD}
uniform sampler2D uPressure; uniform sampler2D uVelocity;
void main() {
  float L = texture(uPressure, vL).x; float R = texture(uPressure, vR).x;
  float T = texture(uPressure, vT).x; float B = texture(uPressure, vB).x;
  vec2 vel = texture(uVelocity, vUv).xy - vec2(R - L, T - B);
  fragColor = vec4(vel, 0.0, 1.0);
}`,
  clear: `${HEAD}
uniform sampler2D uTexture; uniform float value;
void main() { fragColor = value * texture(uTexture, vUv); }`,
  // The dye stores two weights (r = deep green, g = light green), not real colors,
  // so the ink always comes out in the site's own theme greens.
  display: `${HEAD}
uniform sampler2D uTexture; uniform vec3 tintA; uniform vec3 tintB; uniform float maxAlpha;
void main() {
  vec2 w = max(texture(uTexture, vUv).rg, 0.0);
  float total = w.x + w.y;
  float a = min(total, 1.0) * maxAlpha;
  vec3 tint = (tintA * w.x + tintB * w.y) / max(total, 0.0001);
  fragColor = vec4(tint * a, a);
}`,
};

type Program = { program: WebGLProgram; u: Record<string, WebGLUniformLocation> };
type FBO = { tex: WebGLTexture; fbo: WebGLFramebuffer; w: number; h: number };
type DoubleFBO = { read: FBO; write: FBO; swap(): void; w: number; h: number };

export default function FluidCursor() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    // A fresh canvas per mount. Reusing one canvas breaks in React dev mode, which mounts
    // effects twice: the first cleanup loses the WebGL context and the canvas stays dead.
    const canvas = document.createElement("canvas");
    canvas.className = "block h-full w-full";
    host.appendChild(canvas);

    const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
    if (!gl || !gl.getExtension("EXT_color_buffer_float")) {
      canvas.remove();
      return;
    }
    const g = gl;

    function compile(type: number, src: string) {
      const s = g.createShader(type)!;
      g.shaderSource(s, src);
      g.compileShader(s);
      return s;
    }
    const vert = compile(g.VERTEX_SHADER, VERT);
    function makeProgram(frag: string): Program {
      const program = g.createProgram()!;
      g.attachShader(program, vert);
      g.attachShader(program, compile(g.FRAGMENT_SHADER, frag));
      g.bindAttribLocation(program, 0, "aPosition");
      g.linkProgram(program);
      const u: Record<string, WebGLUniformLocation> = {};
      const n = g.getProgramParameter(program, g.ACTIVE_UNIFORMS) as number;
      for (let i = 0; i < n; i++) {
        const name = g.getActiveUniform(program, i)!.name;
        u[name] = g.getUniformLocation(program, name)!;
      }
      return { program, u };
    }
    const P = Object.fromEntries(Object.entries(FRAG).map(([k, src]) => [k, makeProgram(src)])) as Record<keyof typeof FRAG, Program>;
    if (!g.getProgramParameter(P.display.program, g.LINK_STATUS)) {
      canvas.remove();
      return;
    }

    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), g.STATIC_DRAW);
    g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer());
    g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), g.STATIC_DRAW);
    g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    g.enableVertexAttribArray(0);

    function fbo(w: number, h: number): FBO {
      const tex = g.createTexture()!;
      g.bindTexture(g.TEXTURE_2D, tex);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
      g.texImage2D(g.TEXTURE_2D, 0, g.RGBA16F, w, h, 0, g.RGBA, g.HALF_FLOAT, null);
      const f = g.createFramebuffer()!;
      g.bindFramebuffer(g.FRAMEBUFFER, f);
      g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, tex, 0);
      g.viewport(0, 0, w, h);
      g.clearColor(0, 0, 0, 1);
      g.clear(g.COLOR_BUFFER_BIT);
      return { tex, fbo: f, w, h };
    }
    function double(w: number, h: number): DoubleFBO {
      const d = { read: fbo(w, h), write: fbo(w, h), w, h, swap() { [d.read, d.write] = [d.write, d.read]; } };
      return d;
    }
    function res(r: number) {
      let aspect = g.drawingBufferWidth / g.drawingBufferHeight;
      if (aspect < 1) aspect = 1 / aspect;
      const big = Math.round(r * aspect);
      return g.drawingBufferWidth > g.drawingBufferHeight ? [big, r] : [r, big];
    }

    let velocity: DoubleFBO, dye: DoubleFBO, pressure: DoubleFBO, divergence: FBO, curl: FBO;
    function initBuffers() {
      const [sw, sh] = res(SIM_RES);
      const [dw, dh] = res(DYE_RES);
      velocity = double(sw, sh);
      dye = double(dw, dh);
      pressure = double(sw, sh);
      divergence = fbo(sw, sh);
      curl = fbo(sw, sh);
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.floor(canvas!.clientWidth * dpr);
      const h = Math.floor(canvas!.clientHeight * dpr);
      if (canvas!.width === w && canvas!.height === h) return false;
      canvas!.width = w;
      canvas!.height = h;
      return true;
    }
    resize();
    initBuffers();

    function bind(p: Program) {
      g.useProgram(p.program);
      return p.u;
    }
    function tex(unit: number, f: FBO) {
      g.activeTexture(g.TEXTURE0 + unit);
      g.bindTexture(g.TEXTURE_2D, f.tex);
      return unit;
    }
    function blit(target: FBO | null) {
      if (target) {
        g.viewport(0, 0, target.w, target.h);
        g.bindFramebuffer(g.FRAMEBUFFER, target.fbo);
      } else {
        g.viewport(0, 0, g.drawingBufferWidth, g.drawingBufferHeight);
        g.bindFramebuffer(g.FRAMEBUFFER, null);
      }
      g.drawElements(g.TRIANGLES, 6, g.UNSIGNED_SHORT, 0);
    }

    function step(dt: number) {
      g.disable(g.BLEND);
      const tx = 1 / velocity.w, ty = 1 / velocity.h;

      let u = bind(P.curl);
      g.uniform2f(u.texelSize, tx, ty);
      g.uniform1i(u.uVelocity, tex(0, velocity.read));
      blit(curl);

      u = bind(P.vorticity);
      g.uniform2f(u.texelSize, tx, ty);
      g.uniform1i(u.uVelocity, tex(0, velocity.read));
      g.uniform1i(u.uCurl, tex(1, curl));
      g.uniform1f(u.curl, CURL);
      g.uniform1f(u.dt, dt);
      blit(velocity.write);
      velocity.swap();

      u = bind(P.divergence);
      g.uniform2f(u.texelSize, tx, ty);
      g.uniform1i(u.uVelocity, tex(0, velocity.read));
      blit(divergence);

      u = bind(P.clear);
      g.uniform1i(u.uTexture, tex(0, pressure.read));
      g.uniform1f(u.value, PRESSURE);
      blit(pressure.write);
      pressure.swap();

      u = bind(P.pressure);
      g.uniform2f(u.texelSize, tx, ty);
      g.uniform1i(u.uDivergence, tex(0, divergence));
      for (let i = 0; i < PRESSURE_ITERATIONS; i++) {
        g.uniform1i(u.uPressure, tex(1, pressure.read));
        blit(pressure.write);
        pressure.swap();
      }

      u = bind(P.gradient);
      g.uniform2f(u.texelSize, tx, ty);
      g.uniform1i(u.uPressure, tex(0, pressure.read));
      g.uniform1i(u.uVelocity, tex(1, velocity.read));
      blit(velocity.write);
      velocity.swap();

      u = bind(P.advection);
      g.uniform2f(u.texelSize, tx, ty);
      g.uniform1f(u.dt, dt);
      g.uniform1i(u.uVelocity, tex(0, velocity.read));
      g.uniform1i(u.uSource, tex(0, velocity.read));
      g.uniform1f(u.dissipation, VELOCITY_DISSIPATION);
      blit(velocity.write);
      velocity.swap();

      g.uniform1i(u.uVelocity, tex(0, velocity.read));
      g.uniform1i(u.uSource, tex(1, dye.read));
      g.uniform1f(u.dissipation, DYE_DISSIPATION);
      blit(dye.write);
      dye.swap();
    }

    function render() {
      g.enable(g.BLEND);
      g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
      g.bindFramebuffer(g.FRAMEBUFFER, null);
      g.clearColor(0, 0, 0, 0);
      g.clear(g.COLOR_BUFFER_BIT);
      const u = bind(P.display);
      g.uniform1i(u.uTexture, tex(0, dye.read));
      g.uniform3f(u.tintA, ...theme.a);
      g.uniform3f(u.tintB, ...theme.b);
      g.uniform1f(u.maxAlpha, theme.max);
      blit(null);
    }

    function splat(x: number, y: number, dx: number, dy: number, color: [number, number, number]) {
      const aspect = canvas!.width / canvas!.height;
      const u = bind(P.splat);
      g.uniform1i(u.uTarget, tex(0, velocity.read));
      g.uniform1f(u.aspectRatio, aspect);
      g.uniform2f(u.point, x, y);
      g.uniform3f(u.color, dx, dy, 0);
      g.uniform1f(u.radius, (SPLAT_RADIUS / 100) * (aspect > 1 ? aspect : 1));
      blit(velocity.write);
      velocity.swap();
      g.uniform1i(u.uTarget, tex(0, dye.read));
      g.uniform3f(u.color, ...color);
      blit(dye.write);
      dye.swap();
    }

    // Theme colors come from the CSS variables, so a theme switch is picked up on the next stroke.
    function hex(v: string, fallback: [number, number, number]): [number, number, number] {
      const m = v.trim().match(/^#([0-9a-f]{6})$/i);
      if (!m) return fallback;
      const n = parseInt(m[1], 16);
      return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
    }
    let theme = { a: [0.08, 0.33, 0.18] as [number, number, number], b: [0.5, 0.78, 0.63] as [number, number, number], max: 0.3 };
    function readTheme() {
      const css = getComputedStyle(document.documentElement);
      const picked = document.documentElement.dataset.theme;
      const dark = picked ? picked === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
      const accent = hex(css.getPropertyValue("--accent"), [0.08, 0.33, 0.18]);
      const text = hex(css.getPropertyValue("--accent-text"), [0.5, 0.78, 0.63]);
      // In light mode both variables are the same deep green, so mix in a softer mint for depth.
      theme = dark
        ? { a: text, b: [0.13, 0.55, 0.32], max: 0.3 }
        : { a: accent, b: [0.45, 0.75, 0.56], max: 0.15 };
    }

    let phase = Math.random() * Math.PI * 2;
    function nextColor(strength: number): [number, number, number] {
      phase += 0.06;
      const mix = 0.5 + 0.5 * Math.sin(phase);
      return [strength * mix, strength * (1 - mix), 0];
    }

    const pointer = { x: 0, y: 0, px: 0, py: 0, moved: false, ready: false };
    let raf = 0;
    let running = false;
    let last = performance.now();
    let lastInput = 0;

    function frame() {
      const now = performance.now();
      const dt = Math.min((now - last) / 1000, 0.016666);
      last = now;
      if (resize()) initBuffers();
      if (pointer.moved) {
        pointer.moved = false;
        const aspect = canvas!.width / canvas!.height;
        let dx = (pointer.x - pointer.px) / canvas!.width;
        let dy = (pointer.py - pointer.y) / canvas!.height;
        if (aspect < 1) dx *= aspect;
        if (aspect > 1) dy /= aspect;
        splat(pointer.x / canvas!.width, 1 - pointer.y / canvas!.height, dx * SPLAT_FORCE, dy * SPLAT_FORCE, nextColor(0.15));
      }
      step(dt);
      render();
      if (now - lastInput < IDLE_MS) {
        raf = requestAnimationFrame(frame);
      } else {
        running = false;
        g.bindFramebuffer(g.FRAMEBUFFER, null);
        g.clearColor(0, 0, 0, 0);
        g.clear(g.COLOR_BUFFER_BIT);
      }
    }
    function wake() {
      lastInput = performance.now();
      if (!running) {
        readTheme();
        running = true;
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    }

    function onMove(e: PointerEvent) {
      if (e.pointerType !== "mouse") return;
      const dpr = canvas!.width / canvas!.clientWidth;
      const x = e.clientX * dpr, y = e.clientY * dpr;
      if (!pointer.ready) {
        pointer.px = x;
        pointer.py = y;
        pointer.ready = true;
      } else {
        pointer.px = pointer.x;
        pointer.py = pointer.y;
      }
      pointer.x = x;
      pointer.y = y;
      pointer.moved = true;
      wake();
    }
    function onDown(e: PointerEvent) {
      if (e.pointerType !== "mouse") return;
      const dpr = canvas!.width / canvas!.clientWidth;
      const a = Math.random() * Math.PI * 2;
      splat((e.clientX * dpr) / canvas!.width, 1 - (e.clientY * dpr) / canvas!.height, Math.cos(a) * 1000, Math.sin(a) * 1000, nextColor(0.3));
      wake();
    }
    function onLeave() {
      pointer.ready = false;
    }

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointerleave", onLeave);
      g.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.remove();
    };
  }, []);

  return <div ref={ref} aria-hidden className="pointer-events-none fixed inset-0 -z-10" />;
}
