"use client";

import * as React from "react";
import { IsoFigure, Plate, Wire } from "../iso/react/draw";
import { asksForStillness, useInView, useLoop, useReadout } from "../iso/react/live";
import type { SolidPaths } from "../iso/iso-kit";
import { gateArm, ram, tray } from "./dynamic";
import { DRAWERS, GATE, TALLY } from "./geometry";
import { FOCUS, LAST, STEPS, clamp, readoutOf, sceneAt, spokenOf, stepAt, type Scene } from "./model";
import { HEIGHT, WIDTH, shift } from "./view";
import * as W from "./world";
import { Steps } from "./steps";
import { lineOnTop } from "../iso/iso-kit";
import { P } from "./view";

const START = 1;
const SPEED = 0.58; // steps per second for a single step
const SPAN = 2.4; // no jump takes longer than this many seconds
const REWIND = 4.2;
const HOLD = 1500;
const HOLD_END = 3800;
const IDLE_BACK = 9000;

type Props = Record<string, React.ReactNode> & { label: string };

const NS = "http://www.w3.org/2000/svg";
const make = (name: string, attrs: Record<string, string>) => {
  const node = document.createElementNS(NS, name);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  return node;
};

/** Gives an empty <g> the markup of a kit solid, once, so its paths can be rewritten per frame. */
function solidIn(host: Element, tone: string, crease: string) {
  if (!host.firstElementChild) {
    host.setAttribute("class", "iso-solid");
    host.append(
      make("path", { class: "iso-fill" }),
      ...[0, 1, 2, 3].map((shade) => make("path", { class: "iso-shade", "data-shade": `${shade}` })),
      make("path", { class: "iso-top" }),
      make("path", { class: "iso-line iso-crease", "data-tone": crease }),
      make("path", { class: "iso-line iso-edge", "data-tone": tone }),
    );
  }
  return host.children;
}

function paint(host: Element, paths: SolidPaths, tone = "mid", crease = "faint") {
  const c = solidIn(host, tone, crease);
  c[0].setAttribute("d", paths.fill);
  for (let i = 0; i < 4; i++) c[1 + i].setAttribute("d", paths.shades[i] ?? "");
  c[5].setAttribute("d", paths.top);
  c[6].setAttribute("d", paths.crease ?? "");
  c[7].setAttribute("d", paths.outline);
}

/** A host that holds several solids; unused ones are hidden. */
function paintMany(host: Element, list: SolidPaths[], tone = "mid", crease = "faint") {
  while (host.children.length < list.length) host.append(make("g", {}));
  Array.from(host.children).forEach((child, index) => {
    const paths = list[index];
    if (!paths) {
      child.setAttribute("display", "none");
      return;
    }
    child.removeAttribute("display");
    paint(child, paths, tone, crease);
  });
}

interface Nodes {
  ballot: SVGGElement | null;
  ballotMarks: (SVGElement | null)[];
  scanLine: SVGPathElement | null;
  packet: SVGGElement | null;
  kinds: (SVGElement | null)[];
  decal: SVGGElement | null;
  omrMarks: (SVGElement | null)[];
  gantry: SVGGElement | null;
  lightLine: SVGPathElement | null;
  screenMarks: (SVGElement | null)[];
  confirm: SVGGElement | null;
  gateArm: SVGGElement | null;
  dial: SVGGElement | null;
  trays: (SVGGElement | null)[];
  panels: (SVGGElement | null)[];
  ticket: SVGGElement | null;
  blocks: (SVGGElement | null)[];
  ram: SVGGElement | null;
  gatewayLamp: SVGGElement | null;
  tallyLamp: SVGGElement | null;
  stations: Element[];
}

const rows = Array.from({ length: W.ROWS }, (_, row) => row);

function collect(root: Element): Nodes {
  const q = <T extends Element>(selector: string) => root.querySelector<T>(selector);
  return {
    ballot: q("[data-role=ballot]"),
    ballotMarks: rows.map((r) => q(`[data-role=ballot-mark-${r}]`)),
    scanLine: q("[data-role=scan-line]"),
    packet: q("[data-role=packet]"),
    kinds: [0, 1, 2].map((k) => q(`[data-role=packet-kind-${k}]`)),
    decal: q("[data-role=decal]"),
    omrMarks: rows.map((r) => q(`[data-role=omr-mark-${r}]`)),
    gantry: q("[data-role=gantry]"),
    lightLine: q("[data-role=light-line]"),
    screenMarks: rows.map((r) => q(`[data-role=screen-mark-${r}]`)),
    confirm: q("[data-role=confirm-btn]"),
    gateArm: q("[data-role=gate-arm]"),
    dial: q("[data-st=seb] [data-role=dial-pointer]"),
    trays: [0, 1].map((i) => q(`[data-role=tray-${i}]`)),
    panels: [0, 1].map((i) => q(`[data-role=panel-${i}]`)),
    ticket: q("[data-role=ticket]"),
    blocks: [0, 1, 2].map((i) => q(`[data-role=block-${i}]`)),
    ram: q("[data-role=ram]"),
    gatewayLamp: q("[data-role=gateway-lamp]"),
    tallyLamp: q("[data-role=tally-lamp]"),
    stations: Array.from(root.querySelectorAll("[data-st]")),
  };
}

const px = (value: number) => `${Math.round(value * 100) / 100}`;
const place = (node: Element | null, x: number, y = 0, z = 0) => node?.setAttribute("transform", shift(x, y, z));

/** Writes one frame of the scene to the page. Only attributes that the model changes. */
function apply(nodes: Nodes, scene: Scene, last: { step: number; gate: number; stamp: number; drawers: string; line: string }) {
  place(nodes.ballot, scene.ballotDx);
  scene.shaded.forEach((value, row) => {
    nodes.ballotMarks[row]?.setAttribute("opacity", px(value));
    if (scene.compare > 0.5) nodes.ballotMarks[row]?.setAttribute("data-hot", "");
    else nodes.ballotMarks[row]?.removeAttribute("data-hot");
  });

  if (nodes.scanLine) {
    if (scene.scanLine === null) nodes.scanLine.setAttribute("opacity", "0");
    else {
      nodes.scanLine.setAttribute("opacity", "1");
      nodes.scanLine.setAttribute("transform", shift(0, scene.scanLine - W.SCAN_AT[1]));
    }
  }

  const carrier = scene.carrier;
  if (nodes.packet) {
    nodes.packet.setAttribute("opacity", px(carrier.opacity));
    place(nodes.packet, carrier.at[0], carrier.at[1], carrier.at[2]);
    nodes.kinds.forEach((node, kind) => node?.setAttribute("opacity", kind === carrier.kind ? "1" : "0"));
  }

  nodes.decal?.setAttribute("opacity", px(scene.decal));
  scene.omrRows.forEach((value, row) => {
    if (value > 0.5) nodes.omrMarks[row]?.setAttribute("data-hot", "");
    else nodes.omrMarks[row]?.removeAttribute("data-hot");
  });
  place(nodes.gantry, 0, scene.head);
  nodes.lightLine?.setAttribute("opacity", px(scene.headLit));

  scene.shaded.forEach((_, row) => {
    nodes.screenMarks[row]?.setAttribute("opacity", px(clamp(scene.screen * W.ROWS - row)));
  });

  if (nodes.confirm) {
    // The voter's Confirm button on the screen dips and lights while it is pressed.
    if (scene.button > 0.5) nodes.confirm.setAttribute("data-pressed", "");
    else nodes.confirm.removeAttribute("data-pressed");
    nodes.confirm.setAttribute("transform", `translate(0 ${px(0.5 * scene.button)})`);
  }

  if (nodes.gateArm) {
    const key = scene.gate.toFixed(3);
    if (key !== `${last.gate}`) {
      paint(nodes.gateArm, gateArm(scene.gate, GATE.armZ, GATE.armH, GATE.armW), "hi");
      last.gate = Number(key);
    }
  }

  nodes.dial?.setAttribute("transform", `rotate(${px(scene.dial)})`);

  const drawers = scene.drawers.map((v) => v.toFixed(3)).join();
  scene.drawers.forEach((open, index) => {
    const out = open * 14;
    if (drawers !== last.drawers) {
      const host = nodes.trays[index];
      if (host) paintMany(host, tray(DRAWERS[index].x0, DRAWERS[index].trayW, DRAWERS[index].z, out), "mid");
    }
    place(nodes.panels[index], 0, out);
  });
  last.drawers = drawers;

  if (nodes.ticket) {
    nodes.ticket.setAttribute("opacity", px(scene.ticket.opacity));
    place(nodes.ticket, scene.ticket.at[0], scene.ticket.at[1], scene.ticket.at[2]);
  }
  scene.blocks.forEach((block, index) => {
    const node = nodes.blocks[index];
    node?.setAttribute("opacity", px(block.opacity));
    place(node, block.at[0], block.at[1], block.at[2]);
  });

  const stamp = scene.stamp.toFixed(2);
  if (nodes.ram && stamp !== `${last.stamp}`) {
    paintMany(nodes.ram, ram(scene.stamp), "mid");
    last.stamp = Number(stamp);
  }

  nodes.gatewayLamp?.setAttribute("opacity", px(scene.gatewayLamp));
  nodes.tallyLamp?.setAttribute("opacity", px(scene.tally));

  if (scene.step !== last.step) {
    last.step = scene.step;
    const focus = FOCUS[scene.step] ?? [];
    for (const node of nodes.stations) {
      if (focus.includes(node.getAttribute("data-st") ?? "")) node.setAttribute("data-on", "");
      else node.removeAttribute("data-on");
    }
  }
}

export function EcasvoteLive(props: Props) {
  const { anchor, say } = useReadout<HTMLDivElement>();
  const root = React.useRef<HTMLDivElement | null>(null);
  const nodes = React.useRef<Nodes | null>(null);
  const last = React.useRef({ step: 0, gate: -1, stamp: -1, drawers: "", line: "" });
  const state = React.useRef({ t: START, target: START, speed: SPEED, tour: true, armed: 0, idle: 0 });
  const visible = useInView(anchor);
  const [step, setStep] = React.useState(START);
  const [atEnd, setAtEnd] = React.useState(false);
  const [announce, setAnnounce] = React.useState("");
  const kickRef = React.useRef<() => void>(() => {});
  const visibleRef = React.useRef(false);

  const draw = React.useCallback(() => {
    const s = state.current;
    if (!nodes.current && root.current) nodes.current = collect(root.current);
    if (!nodes.current) return;
    apply(nodes.current, sceneAt(s.t), last.current);
    say(readoutOf(s.t));
  }, [say]);

  // One frame: move the story clock toward its target, then write the scene.
  const tick = React.useCallback(
    (dt: number, calm: boolean) => {
      const s = state.current;
      const gap = s.target - s.t;
      if (calm) s.t = s.target;
      else if (Math.abs(gap) < 1e-3) s.t = s.target;
      else s.t += Math.sign(gap) * Math.min(Math.abs(gap), s.speed * dt);
      draw();
      const moving = s.t !== s.target;
      if (!moving && s.tour && !s.armed && !calm) {
        const waiting = s.target >= LAST ? HOLD_END : HOLD;
        s.armed = window.setTimeout(() => {
          s.armed = 0;
          if (!s.tour || document.hidden || !visibleRef.current) return;
          if (s.target >= LAST) {
            s.speed = REWIND;
            s.target = START;
          } else {
            s.speed = SPEED;
            s.target += 1;
          }
          setStep(stepAt(s.target));
          setAtEnd(s.target >= LAST);
          kickRef.current();
        }, waiting);
      }
      return moving;
    },
    [draw],
  );

  const kick = useLoop(tick, visible);
  React.useEffect(() => {
    kickRef.current = kick;
  }, [kick]);

  // Every control goes through here, so a person always takes the tour over.
  const takeOver = React.useCallback(() => {
    const s = state.current;
    s.tour = false;
    window.clearTimeout(s.armed);
    s.armed = 0;
    window.clearTimeout(s.idle);
    s.idle = window.setTimeout(() => {
      s.tour = true;
      if (visibleRef.current) kickRef.current();
    }, IDLE_BACK);
  }, []);

  const go = React.useCallback(
    (to: number, replay = false) => {
      const s = state.current;
      const target = clamp(to, START, LAST);
      if (replay) s.t = target - 1;
      const gap = Math.abs(target - s.t);
      s.speed = target < s.t ? Math.max(REWIND, gap / SPAN) : Math.max(SPEED, gap / SPAN);
      s.target = target;
      setStep(stepAt(target));
      setAtEnd(target >= LAST);
      setAnnounce(spokenOf(target));
      kick();
    },
    [kick],
  );

  const choose = React.useCallback(
    (k: number) => {
      takeOver();
      const s = state.current;
      go(k, Math.abs(s.t - k) < 1e-3 && !asksForStillness());
    },
    [go, takeOver],
  );

  const next = React.useCallback(() => {
    takeOver();
    const s = state.current;
    if (s.target >= LAST && s.t >= LAST - 1e-3) {
      // Replay: rewind to the first step, then the person plays it forward again.
      s.speed = REWIND;
      go(START);
    } else go(Math.floor(s.target + 1e-6) + 1);
  }, [go, takeOver]);

  React.useEffect(() => {
    const s = state.current;
    draw();
    return () => {
      window.clearTimeout(s.armed);
      window.clearTimeout(s.idle);
    };
  }, [draw]);

  // Coming into view wakes the loop, which also arms the tour; leaving view stops it.
  React.useEffect(() => {
    visibleRef.current = visible;
    if (visible) kick();
  }, [visible, kick]);

  const onKey = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      takeOver();
      go(Math.min(LAST, step + 1));
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      takeOver();
      go(Math.max(START, step - 1));
    } else if (event.key === "Home") {
      event.preventDefault();
      choose(START);
    } else if (event.key === "End") {
      event.preventDefault();
      choose(LAST);
    }
  };

  const current = STEPS[step - 1];
  return (
    <div className="ecv not-prose" ref={root} onKeyDown={onKey}>
      <Plate
        fig="Fig 1"
        title="Ballot to ledger"
        hint="Click a step"
        readout={readoutOf(START)}
        keys={[
          { mark: "lit", label: "The parts the current step is working with" },
          { mark: "raised", label: "Paper ballot and the blocks on every ledger" },
        ]}
      >
        <div ref={anchor}>
          <IsoFigure width={WIDTH} height={HEIGHT} label={props.label}>
            {props.base}
            {props.conduit}
            {props.busFloor}
            {props.tally}
            <Wire from={TALLY.cableFrom} via={TALLY.cableVia} to={TALLY.cableTo} tone="lo" />
            {props.pmb}
            {props.dept}
            {props.seb}
            {props.busBack}
            {props.pressBack}
            {props.blocks}
            {props.ticket}
            <g data-role="ram" data-st="orderer" />
            {props.pressFront}
            {props.busFront}
            {props.feed}
            {props.scannerBack}
            {props.ballot}
            <path className="iso-line ecv-beam" data-tone="lit" data-role="scan-line" d={scanPath} opacity={0} />
            {props.scannerFront}
            {props.reviewBack}
            {props.omr}
            {props.omrImage}
            {props.gantry}
            {props.db}
            {props.gateway}
            {props.packet}
            {props.gate}
          </IsoFigure>
        </div>
      </Plate>
      <Steps step={step} atEnd={atEnd} onChoose={choose} onNext={next} current={current} />
      <p className="iso-caption ecv-caption">
        Three vault cabinets stand for the three organisations on one Fabric channel, <code>mychannel</code>, each running the <code>ecasvote</code> chaincode (TypeScript). SEB (Org1MSP) is the
        endorser and committer and holds the private data in its two drawers, <code>pdcVoters</code> and <code>pdcBallots</code>. Department (Org2MSP) co-endorses public operations like election
        lifecycle and tally queries. PMB/SAMASA (Org3MSP) is an observer: it keeps its own copy of the public ledger to verify results independently. A local database keeps off-chain records for
        admin and fast queries. The tally numbers are demo values, and the txId is a sample.
      </p>
      <p className="ecv-live" aria-live="polite" role="status">
        {announce}
      </p>
    </div>
  );
}

// The scanner's light bar, drawn across the ballot at its starting row and moved down it with a translate.
const scanPath = lineOnTop([W.SCAN_AT[0] - W.BW / 2 - 1, W.SCAN_AT[1]], [W.SCAN_AT[0] + W.BW / 2 + 1, W.SCAN_AT[1]], W.BED_Z + W.BALLOT_T + 0.2, P);
