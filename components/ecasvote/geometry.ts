import {
  corners,
  cylinder,
  extrude,
  haloOf,
  insetPlan,
  knurl,
  lineOnTop,
  onTop,
  pathOf,
  planOutline,
  pointsAt,
  ring,
  segment,
  sideArc,
  sideMatrix,
  sideRing,
  sideSeam,
  sideTicks,
  slabOf,
  topTicks,
  type Flat,
  type Plan,
  type Point3,
  type SolidPaths,
} from "../iso/iso-kit";
import { P, at } from "./view";
import * as W from "./world";

// ---- Small wrappers so the parts below read like a parts list ----------------------------------
export const slab = (plan: Plan, z: number, h: number, steps = 3, bevel = 0): SolidPaths => slabOf(plan, z, h, P, steps, bevel);
export const drum = (cx: number, cy: number, r: number, z: number, h: number, steps = 24, bevel = 0): SolidPaths => cylinder(cx, cy, r, z, h, P, steps, bevel);
export const line3 = (a: Point3, b: Point3) => segment(a, b, P);
export const dots = (points: Point3[]): Flat[] => pointsAt(points, P);
export const outline = (plan: Plan, z: number, steps = 3) => planOutline(plan, z, P, steps);
export const plan = (x: number, y: number, w: number, d: number, r = 0): Plan => ({ x, y, w, d, r });

/** A closed outline of a rectangle standing on a face with normal +y. */
export const faceRect = (x0: number, x1: number, z0: number, z1: number, y: number) =>
  pathOf([at([x0, y, z0]), at([x1, y, z0]), at([x1, y, z1]), at([x0, y, z1])], true);
/** Same, as a closed outline on a face with normal +x. */
export const sideRect = (y0: number, y1: number, z0: number, z1: number, x: number) =>
  pathOf([at([x, y0, z0]), at([x, y1, z0]), at([x, y1, z1]), at([x, y0, z1])], true);

const byDepth = <T extends [number, number]>(points: T[]) =>
  [...points].sort((a, b) => a[0] * 0.559 + a[1] * 0.829 - (b[0] * 0.559 + b[1] * 0.829));

// ---- The bench -----------------------------------------------------------------------------------------------
export const BENCH = (() => {
  const feet = byDepth(corners(W.BASE, 26)).map(([x, y]) => [
    drum(x, y, 7.4, -W.BASE_H - W.FOOT_H, 1.6, 28),
    drum(x, y, 5.6, -W.BASE_H - W.FOOT_H + 1.6, W.FOOT_H - 1.6, 28),
  ]);
  const screws = corners(W.BASE, 11);
  const strip = plan(-244, 112.5, 380, 7, 1);
  const label = plan(152, 109.5, 86, 13, 1.6);
  const ticks = topTicks(-240, 132, 4, 5, strip.y + 0.7, 0.6, [2, 3.4], P);
  return {
    halo: haloOf(W.BASE, -W.BASE_H - W.FOOT_H, W.BASE_H + W.FOOT_H, P),
    feet,
    slab: slab(W.BASE, -W.BASE_H, W.BASE_H, 10, 1.4),
    groove: outline(insetPlan(W.BASE, 6), 0, 10),
    screwRings: screws.map(([x, y]) => ring(x, y, 2.3, 0, P, 16)).join(""),
    screws: dots(screws.map(([x, y]) => [x, y, 0] as Point3)),
    strip: slab(strip, 0, 0.6, 3),
    stripMinor: ticks.minor,
    stripMajor: ticks.major,
    label: slab(label, 0, 0.8, 4),
    labelEdge: outline(insetPlan(label, 1.8), 0.8, 4),
    labelRules: [
      lineOnTop([label.x + 7, label.y + 4], [label.x + 56, label.y + 4], 0.8, P),
      lineOnTop([label.x + 7, label.y + 6.6], [label.x + 42, label.y + 6.6], 0.8, P),
      lineOnTop([label.x + 7, label.y + 9.2], [label.x + 50, label.y + 9.2], 0.8, P),
    ].join(""),
    labelScrews: dots([
      [label.x + 3.4, label.y + label.d / 2, 0.8],
      [label.x + label.w - 3.4, label.y + label.d / 2, 0.8],
    ]),
  };
})();

// ---- Conduit: the shallow channel the carrier rides ------------------------------------------------
export const CONDUIT = (() => {
  const x0 = W.CONDUIT_FROM;
  const y0 = W.CONDUIT_Y - W.CONDUIT_W / 2;
  const y1 = W.CONDUIT_Y + W.CONDUIT_W / 2;
  const v0 = W.VAULT_X - W.CONDUIT_W / 2;
  const v1 = W.VAULT_X + W.CONDUIT_W / 2;
  const ringPts: [number, number][] = [
    [x0, y0],
    [v0, y0],
    [v0, W.SLOT_Y],
    [v1, W.SLOT_Y],
    [v1, y1],
    [x0, y1],
  ];
  const centre: [number, number][] = [];
  for (let x = x0 + 8; x < W.VAULT_X; x += 14) centre.push([x, W.CONDUIT_Y]);
  for (let y = W.CONDUIT_Y; y > W.SLOT_Y + 6; y -= 14) centre.push([W.VAULT_X, y]);
  const docks = [W.SCAN_AT[0], W.REVIEW_CX, W.OMR_AT[0], W.GATE_AT].map((x) => plan(x - 11, W.CONDUIT_Y - 7, 22, 14, 2));
  return {
    bed: extrude(ringPts, 0, 0.5, P, { convex: false }),
    centre: dots(centre.map(([x, y]) => [x, y, 0.5] as Point3)),
    // The edge rails, one on each side of the channel.
    railsFront: line3([x0, y1, 0.5], [v1, y1, 0.5]),
    railBack: line3([x0, y0, 0.5], [v0, y0, 0.5]),
    railSide: line3([v0, y0, 0.5], [v0, W.SLOT_Y, 0.5]) + line3([v1, y1, 0.5], [v1, W.SLOT_Y, 0.5]),
    docks: docks.map((d) => slab(d, 0.5, 0.5, 3)),
    dockEdges: docks.map((d) => outline(insetPlan(d, 2), 1, 3)),
    stopX: dots([[x0 + 3, W.CONDUIT_Y, 0.5]]),
  };
})();

// ---- A ballot, built once at the origin of its own plan --------------------------------------------------
/** Everything printed on a ballot, with its centre at (cx, cy) and its top face at z. */
export function ballotParts(cx: number, cy: number, z: number, thickness: number, sheet = true) {
  const x0 = cx - W.BW / 2;
  const y0 = cy - W.BD / 2;
  const top = z + thickness;
  const pt = (u: number, v: number, dz = 0): [number, number] => [x0 + u, y0 + v + dz];
  const rule = (u0: number, u1: number, v: number) => lineOnTop(pt(u0, v), pt(u1, v), top, P);
  const qr = { u: 34, v: 3, s: 10 };
  const finder = (u: number, v: number) => outline(plan(x0 + u, y0 + v, 3, 3, 0), top, 2);
  const qrDots: Point3[] = [];
  const pattern = [
    [0, 4], [1, 4], [2, 4], [4, 4], [6, 4], [8, 4],
    [4, 0], [4, 1], [6, 1], [8, 0], [4, 2], [5, 2], [7, 2], [8, 3],
    [0, 6], [2, 6], [3, 7], [5, 6], [6, 7], [8, 6], [9, 7], [4, 8], [7, 9], [1, 8],
  ];
  for (const [i, j] of pattern) qrDots.push([x0 + qr.u + 0.6 + i * 0.9, y0 + qr.v + 0.6 + j * 0.9, top]);

  const bubbles: string[] = [];
  const marks: string[] = [];
  const names: string[] = [];
  for (let row = 0; row < W.ROWS; row++) {
    for (let col = 0; col < W.COLS; col++) {
      const [u, v] = W.markOf(row, col);
      bubbles.push(ring(x0 + u, y0 + v, W.BUBBLE_R, top, P, 14));
      if (W.PICKS[row] === col) marks.push(ring(x0 + u, y0 + v, W.BUBBLE_R - 0.35, top, P, 14));
    }
    names.push(rule(4, 14.4, W.ROW0 + row * W.ROW_GAP));
  }
  const cornerMarks = [
    [1.4, 1.4],
    [W.BW - 4, 1.4],
    [1.4, W.BD - 4],
    [W.BW - 4, W.BD - 4],
  ].map(([u, v]) => outline(plan(x0 + u, y0 + v, 2.6, 2.6, 0), top, 2));

  return {
    sheet: sheet ? slab(plan(x0, y0, W.BW, W.BD, 1.2), z, thickness, 3, 0.2) : null,
    header: rule(4, 28, 5) + rule(4, 21, 8.4),
    qr: outline(plan(x0 + qr.u, y0 + qr.v, qr.s, qr.s, 0), top, 2),
    qrFinders: finder(qr.u + 0.9, qr.v + 0.9) + finder(qr.u + qr.s - 3.9, qr.v + 0.9) + finder(qr.u + 0.9, qr.v + qr.s - 3.9),
    qrDots: dots(qrDots),
    bubbles: bubbles.join(""),
    marks,
    names: names.join(""),
    footer: rule(4, 22, W.BD - 5) + rule(4, 14, W.BD - 8),
    cornerMarks: cornerMarks.join(""),
  };
}

// ---- Feed tray and scanner -------------------------------------------------------------------------------
export const FEED = (() => {
  const body = W.FEED;
  const stops = [
    plan(body.x + 3, body.y + 3, 10, 2.4, 0.6),
    plan(body.x + 3, body.y + 3, 2.4, 12, 0.6),
    plan(body.x + 3, body.y + body.d - 5.4, 10, 2.4, 0.6),
    plan(body.x + 3, body.y + body.d - 15, 2.4, 12, 0.6),
  ];
  return {
    halo: haloOf(body, 0, W.BED_Z, P),
    body: slab(body, 0, W.BED_Z, 4, 0.7),
    seat: outline(plan(W.FEED_AT[0] - W.BW / 2 - 1.5, W.FEED_AT[1] - W.BD / 2 - 1.5, W.BW + 3, W.BD + 3, 1.6), W.BED_Z, 4),
    well: outline(insetPlan(body, 2.4), W.BED_Z, 4),
    stops: stops.map((s) => slab(s, W.BED_Z, 1.8, 2)),
    screws: dots(corners(body, 6).map(([x, y]) => [x, y, W.BED_Z] as Point3)),
    seam: sideSeam(body, 3.2, P, 4),
    // two guide rails run on across the gap to the scanner
    rails: [W.FEED_AT[1] - 28, W.FEED_AT[1] + 28].map((y) => slab(plan(body.x + body.w - 4, y - 1.4, 78, 2.8, 0.8), W.BED_Z - 0.5, 1, 2)),
  };
})();

export const SCANNER = (() => {
  const body = W.SCANNER;
  const glass = plan(W.SCAN_AT[0] - W.BW / 2 - 4, W.SCAN_AT[1] - W.BD / 2 - 4, W.BW + 8, W.BD + 8, 2);
  const back = plan(body.x, body.y, body.w, 5, 1);
  const right = plan(body.x + body.w - 5, body.y, 5, body.d, 1);
  const lip = plan(body.x, body.y + body.d - 3, body.w, 3, 0.8);
  const panel = plan(body.x + 8, body.y + body.d - 1.6, 40, 1.6, 0.4);
  return {
    halo: haloOf(body, 0, W.BED_Z, P),
    body: slab(body, 0, W.BED_Z, 4, 0.7),
    glass: slab(glass, W.BED_Z - 0.2, 0.2, 3),
    glassEdge: outline(glass, W.BED_Z, 3),
    glassInner: outline(insetPlan(glass, 1.6), W.BED_Z, 3),
    back: slab(back, W.BED_Z, 6, 2, 0.5),
    right: slab(right, W.BED_Z, 6, 2, 0.5),
    lip: slab(lip, W.BED_Z, 1.8, 2),
    panelRules: lineOnTop([panel.x + 3, panel.y + 0.2], [panel.x + 32, panel.y + 0.2], W.BED_Z - 1, P),
    hinge: [body.x + 10, body.x + body.w - 18].map((x) => slab(plan(x, body.y + 0.4, 8, 3.6, 0.6), W.BED_Z + 6, 1.8, 2, 0.3)),
    screws: dots([
      [body.x + 4, body.y + body.d - 4, W.BED_Z],
      [body.x + body.w - 4, body.y + body.d - 4, W.BED_Z],
      [body.x + 4, body.y + 8, W.BED_Z],
    ]),
    lamp: dots([[body.x + body.w - 8, body.y + body.d - 1.2, W.BED_Z - 3]]),
    seam: sideSeam(body, 3.2, P, 4),
  };
})();

// ---- Review desk: the voter's monitor on its stand ---------------------------------------------
export const REVIEW = (() => {
  const m = W.MONITOR;
  const foot = plan(m.x + 20, m.y - 8, 32, 26, 3);
  const neck = plan(m.x + 32, m.y + 1, 8, 6, 1);
  const frameY = m.y + m.d;
  return {
    halo: haloOf(foot, 0, 6, P),
    foot: slab(foot, 0, 3, 4, 0.5),
    footScrews: dots([
      [foot.x + 4, foot.y + 4, 3],
      [foot.x + foot.w - 4, foot.y + 4, 3],
      [foot.x + 4, foot.y + foot.d - 4, 3],
      [foot.x + foot.w - 4, foot.y + foot.d - 4, 3],
    ]),
    neck: slab(neck, 3, W.MONITOR_Z - 3, 2, 0.3),
    hinge: slab(plan(m.x + 26, m.y + 2, 20, 4, 1), W.MONITOR_Z - 3, 3, 2),
    body: slab(m, W.MONITOR_Z, W.MONITOR_H, 4, 0.8),
    bezel: faceRect(m.x + 3.2, m.x + m.w - 3.2, W.MONITOR_Z + 3.2, W.MONITOR_Z + W.MONITOR_H - 3.2, frameY),
    topVents: [0, 1, 2, 3, 4, 5].map((i) => outline(plan(m.x + 9 + i * 4.2, m.y + 1.8, 1.6, 4.4, 0.7), W.MONITOR_Z + W.MONITOR_H, 2)).join(""),
    seam: sideSeam(m, W.MONITOR_Z + 6, P, 4),
    lamp: dots([[m.x + m.w - 6, frameY, W.MONITOR_Z + 1.9]]),
    screenAt: sideMatrix([m.x + 5, frameY], W.MONITOR_Z + W.MONITOR_H - 5, P, "left"),
    screenW: m.w - 10,
    screenH: W.MONITOR_H - 10,
  };
})();

// ---- OMR worker: bed with the ballot template, and a gantry carrying the reading head -----------------------------------------
export const OMR = (() => {
  const base = W.OMR;
  const bedPlan = plan(W.OMR_AT[0] - W.BW / 2 - 4, W.OMR_AT[1] - W.BD / 2 - 4, W.BW + 8, W.BD + 8, 2);
  const tpl = ballotParts(W.OMR_AT[0], W.OMR_AT[1], W.OMR_BED_Z, 0, false);
  const railY0 = base.y + 4;
  const railLen = base.d - 8;
  const rails = [base.x + 6, base.x + base.w - 12].map((x) => plan(x, railY0, 6, railLen, 1));
  return {
    halo: haloOf(base, 0, W.OMR_BED_Z, P),
    base: slab(base, 0, W.OMR_BED_Z, 4, 0.7),
    seam: sideSeam(base, 2.6, P, 4),
    bed: slab(bedPlan, W.OMR_BED_Z - 0.2, 0.2, 3),
    bedEdge: outline(bedPlan, W.OMR_BED_Z, 3),
    // the ballot template printed on the bed
    templateRings: tpl.bubbles,
    templateRules: tpl.names + tpl.header,
    templateQr: tpl.qr,
    templateCorners: tpl.cornerMarks,
    // the same sheet as the image arrives on it
    image: ballotParts(W.OMR_AT[0], W.OMR_AT[1], W.OMR_BED_Z, 0.5, true),
    rails: rails.map((r) => slab(r, W.OMR_BED_Z, 2, 2, 0.3)),
    railGrooves: rails.map((r) => lineOnTop([r.x + 3, r.y + 3], [r.x + 3, r.y + r.d - 3], W.OMR_BED_Z + 2, P)).join(""),
    screws: dots(corners(base, 5).map(([x, y]) => [x, y, W.OMR_BED_Z] as Point3)),
    stopRule: sideTicks(base.x + 8, base.x + base.w - 8, 4, 5, base.y + base.d, W.OMR_BED_Z - 0.6, [1.4, 2.6], P),
  };
})();

/**
 * The gantry that sweeps over the bed. It is built with its crossbar at y = 0 and moved along y
 * with a translate, so every part below is centred on the crossbar.
 */
export const GANTRY = (() => {
  const zBar = 22;
  const postPlans = [W.BRIDGE_X0, W.BRIDGE_X1 - 8].map((x) => plan(x, -4, 8, 8, 1.4));
  const bar = plan(W.BRIDGE_X0, -4, W.BRIDGE_X1 - W.BRIDGE_X0, 8, 1.4);
  const lightPlan = plan(W.OMR_AT[0] - 24, -1.8, 48, 3.6, 1);
  const headPlan = plan(W.OMR_AT[0] - 11, -5.4, 22, 10.8, 1.6);
  return {
    carriages: postPlans.map((p) => slab(plan(p.x - 1, -5.2, p.w + 2, 10.4, 1.4), W.OMR_BED_Z + 2, 3, 2, 0.4)),
    posts: postPlans.map((p) => slab(p, W.OMR_BED_Z + 5, zBar - W.OMR_BED_Z - 5, 3, 0.5)),
    postScrews: postPlans.map((p) => dots([[p.x + p.w / 2, p.y + p.d, W.OMR_BED_Z + 12]])).flat(),
    bar: slab(bar, zBar, 6, 3, 0.6),
    barSeam: sideSeam(bar, zBar + 3.2, P, 3),
    barRules: [lineOnTop([bar.x + 12, bar.y + 4], [bar.x + 28, bar.y + 4], zBar + 6, P), lineOnTop([bar.x + bar.w - 28, bar.y + 4], [bar.x + bar.w - 12, bar.y + 4], zBar + 6, P)].join(""),
    head: slab(headPlan, zBar - 4.2, 4.2, 3, 0.4),
    light: slab(lightPlan, zBar - 8.4, 4, 2, 0.3),
    lens: dots(Array.from({ length: 8 }, (_, i) => [lightPlan.x + 6 + i * 5.2, lightPlan.y + lightPlan.d, zBar - 6.4] as Point3)),
    // the line of light the head throws down on the sheet, centred on the crossbar
    lightLine: (width = 50) => lineOnTop([W.OMR_AT[0] - width / 2, 0], [W.OMR_AT[0] + width / 2, 0], W.OMR_BED_Z + 0.7, P),
    barZ: zBar,
  };
})();

// ---- Gateway: the hub box, with the local database beside it ------------------------------------------------
export const GATEWAY = (() => {
  const g = W.GATEWAY;
  const plinth = plan(g.x - 3, g.y - 3, g.w + 6, g.d + 6, 4);
  const cap = plan(g.x - 1.5, g.y - 1.5, g.w + 3, g.d + 3, 4.5);
  const face = g.y + g.d;
  const sockets = [W.GATE_AT - 17, W.GATE_AT, W.GATE_AT + 17].map((x) => [x, 22] as [number, number]);
  const vents = Array.from({ length: 5 }, (_, i) => plan(g.x + 12 + i * 10, g.y + 14, 5, 34, 2));
  return {
    halo: haloOf(plinth, 0, 6, P),
    plinth: slab(plinth, 0, 4, 4, 0.5),
    body: slab(g, 4, W.GATEWAY_TOP - 8, 5, 0.9),
    cap: slab(cap, W.GATEWAY_TOP - 4, 4, 5, 0.7),
    seams: sideSeam(g, 14, P, 5) + sideSeam(g, 32, P, 5),
    vents: vents.map((v) => outline(v, W.GATEWAY_TOP, 2)).join(""),
    panel: faceRect(g.x + 8, g.x + g.w - 8, 10, 33, face),
    sockets: sockets.map(([x, z]) => sideRing([x, face, z], 4.2, "y", P, 22)).join(""),
    socketCores: sockets.map(([x, z]) => sideRing([x, face, z], 2.3, "y", P, 18)).join(""),
    socketDots: dots(sockets.map(([x, z]) => [x, face, z] as Point3)),
    sockets3: sockets,
    rivets: dots([
      [g.x + 4, face, 8],
      [g.x + g.w - 4, face, 8],
      [g.x + 4, face, 36],
      [g.x + g.w - 4, face, 36],
    ]),
    lamps: sockets.map(([x]) => [x, face, 29] as Point3),
    lampsFlat: dots(sockets.map(([x]) => [x, face, 29] as Point3)),
    face,
  };
})();

export const LOCAL_DB = (() => {
  const [cx, cy] = W.DB_AT;
  const discs = [0, 1, 2].map((i) => drum(cx, cy, 8.6, 5 + i * 9, 7.6, 34, 0.4));
  return {
    halo: haloOf(plan(cx - 11, cy - 11, 22, 22, 11), 0, 6, P),
    flange: drum(cx, cy, 11, 0, 3.4, 40, 0.4),
    flangeScrews: dots([-1, 0.35, 2.2, 4.2].map((a) => [cx + 8.6 * Math.cos(a), cy + 8.6 * Math.sin(a), 3.4] as Point3)),
    discs,
    seams: [0, 1, 2].map((i) => sideArc(cx, cy, 8.6, 5 + i * 9 + 3.8, P, 20)).join(""),
    slots: [0, 1, 2].map((i) => lineOnTop([cx - 4, cy + 7.6 - i * 0.05], [cx + 4, cy + 7.6 - i * 0.05], 5 + i * 9 + 3.8, P)).join(""),
    cap: drum(cx, cy, 8.6, 32, 2.6, 34, 0.4),
    capRing: ring(cx, cy, 6.4, 34.6, P, 24),
    lamp: dots([[cx + 4.6, cy + 7.2, 12.6], [cx + 4.6, cy + 7.2, 21.6]]),
    knurl: knurl(cx, cy, 8.6, 32, 34.6, 30, P, 0.3),
    // a short coupler joins it to the gateway
    coupler: slab(plan(cx + 7, cy - 3, W.GATEWAY.x - cx - 7, 6, 1), 15, 5, 2, 0.3),
    couplerBands: [cx + 10, W.GATEWAY.x - 4].map((x) => line3([x, cy + 3, 15.6], [x, cy + 3, 19.4])).join(""),
  };
})();

// ---- Integrity gate: a swing barrier across the vault conduit ---------------------------------------------------
export const GATE = (() => {
  const [px, py] = W.GATE_PIVOT;
  return {
    post: drum(px, py, 3.6, 0, 16, 20, 0.4),
    postCap: drum(px, py, 4.4, 16, 2, 22, 0.3),
    postRing: sideArc(px, py, 3.6, 8, P, 14),
    foot: slab(plan(px - 6, py - 6, 12, 12, 2), 0, 1.6, 3, 0.3),
    footScrews: dots([[px - 4, py - 4, 1.6], [px + 4, py - 4, 1.6], [px - 4, py + 4, 1.6], [px + 4, py + 4, 1.6]]),
    // the cradle the closed arm rests in
    cradle: slab(plan(px - W.GATE_LEN - 7.5, py - 2.6, 5, 5.2, 0.8), 0, 10, 2, 0.3),
    cradleFoot: slab(plan(px - W.GATE_LEN - 9.5, py - 4.6, 9, 9.2, 1.4), 0, 1.2, 2),
    armZ: 10.6,
    armH: 3.4,
    armW: 2.8,
  };
})();

// ---- The Fabric network -------------------------------------------------------------------------------------------------------------
export interface VaultKit {
  x: number;
  halo: string;
  lower: SolidPaths;
  skirt: string;
  floor: SolidPaths;
  stops: SolidPaths[];
  cards: SolidPaths[];
  cardEdges: string;
  newSlot: string;
  slotRule: string;
  upper: SolidPaths;
  louvers: SolidPaths[];
  cap: SolidPaths;
  capSeam: string;
  slotOutline: string;
  cartridge: SolidPaths;
  cartridgeRibs: string;
  cartridgeLabel: string;
  cartridgeTab: SolidPaths;
  door: SolidPaths;
  doorInner: string;
  doorScrews: Flat[];
  hinges: SolidPaths[];
  handlePosts: SolidPaths[];
  handle: SolidPaths;
  plate: SolidPaths;
  plateScrews: Flat[];
  plateAt: string;
  dialAt: string;
  doorTop: number;
  seb: boolean;
}

export function vaultKit(x: number, seb: boolean): VaultKit {
  const upperH = W.VAULT_H - 4 - W.LOWER_H;
  const doorTop = 72;
  const doorBottom = seb ? 55 : 22;
  const lowerPlan = plan(x + 2, W.VAULT_BACK, W.VAULT_W - 4, W.LOWER_FRONT - W.VAULT_BACK, 2);
  const upperPlan = plan(x, W.VAULT_BACK, W.VAULT_W, W.VAULT_FRONT - W.VAULT_BACK, 3);
  const capPlan = plan(x - 2, W.VAULT_BACK - 2, W.VAULT_W + 4, W.VAULT_FRONT - W.VAULT_BACK + 4, 3.5);
  const doorPlan = plan(x + 6, W.VAULT_FRONT, W.VAULT_W - 12, 2, 1.4);
  const front = W.VAULT_FRONT + 2;
  const cardPlan = (cx: number) => plan(cx - W.BLOCK_W / 2, W.BLOCK_IN_Y - W.BLOCK_D / 2, W.BLOCK_W, W.BLOCK_D, 0.8);
  const slotPlan = (index: number) => cardPlan(W.slotX(x, index));
  const cart = plan(x + 28, -124, 40, 16, 1.6);
  return {
    x,
    seb,
    halo: haloOf(plan(x, W.VAULT_BACK, W.VAULT_W, 84, 3), 0, 10, P),
    lower: slab(lowerPlan, 0, W.LOWER_H, 3, 0.5),
    skirt: sideSeam(lowerPlan, 3.4, P, 3),
    floor: slab(plan(x + 2, W.LOWER_FRONT, 58, 12, 1), 0, 0.4, 2),
    stops: [plan(x + 3, W.LOWER_FRONT + 1, 3, 10, 0.6), plan(x + 3 + 53, W.LOWER_FRONT + 1, 3, 10, 0.6)].map((s) => slab(s, 0.4, 12, 2, 0.3)),
    cards: Array.from({ length: W.KEPT }, (_, i) => slab(slotPlan(i), W.BUS_Z, W.BLOCK_H, 2, 0.3)),
    cardEdges: Array.from({ length: W.KEPT }, (_, i) => {
      const p = slotPlan(i);
      return line3([p.x + p.w, p.y + p.d, W.BUS_Z + 2.4], [p.x + p.w, p.y + p.d, W.BUS_Z + W.BLOCK_H - 2.4]);
    }).join(""),
    newSlot: outline(slotPlan(W.NEW_SLOT), 0.4, 2),
    slotRule: line3([W.slotX(x, W.NEW_SLOT) + W.BLOCK_W / 2 + 1.5, W.LOWER_FRONT + 0.2, 0.4], [W.slotX(x, W.NEW_SLOT) + W.BLOCK_W / 2 + 1.5, W.VAULT_FRONT - 0.4, 0.4]),
    upper: slab(upperPlan, W.LOWER_H, upperH, 5, 0.9),
    louvers: Array.from({ length: 5 }, (_, i) => slab(plan(x + W.VAULT_W, W.VAULT_BACK + 8 + i * 11.6, 0.8, 7, 0.3), 30, 34, 2)),
    cap: slab(capPlan, W.VAULT_H - 4, 4, 6, 0.8),
    capSeam: sideSeam(capPlan, W.VAULT_H - 2, P, 6),
    slotOutline: outline(insetPlan(cart, -2), W.VAULT_H, 3),
    cartridge: slab(cart, W.VAULT_H, 6, 3, 0.6),
    cartridgeRibs: [0, 1, 2, 3, 4].map((i) => lineOnTop([cart.x + 6 + i * 6, cart.y], [cart.x + 6 + i * 6, cart.y + cart.d], W.VAULT_H + 6, P)).join(""),
    cartridgeLabel: lineOnTop([cart.x + 4, cart.y + cart.d / 2 + 0.4], [cart.x + 18, cart.y + cart.d / 2 + 0.4], W.VAULT_H + 6, P),
    cartridgeTab: slab(plan(cart.x + cart.w - 6, cart.y + cart.d, 4, 3, 0.6), W.VAULT_H, 4.4, 2, 0.2),
    door: slab(doorPlan, doorBottom, doorTop - doorBottom, 3, 0.5),
    doorInner: faceRect(x + 9.4, x + W.VAULT_W - 9.4, doorBottom + 3.2, doorTop - 3.2, front),
    doorScrews: dots([
      [x + 9.4, front, doorBottom + 3.2],
      [x + W.VAULT_W - 9.4, front, doorBottom + 3.2],
      [x + 9.4, front, doorTop - 3.2],
      [x + W.VAULT_W - 9.4, front, doorTop - 3.2],
    ]),
    hinges: [doorBottom + 5, doorTop - 9].map((z) => slab(plan(x + 4, front - 0.2, 2.8, 3, 0.8), z, 4.4, 2, 0.2)),
    handlePosts: [doorBottom + 10, doorBottom + 26].map((z) => slab(plan(x + 82, front, 2.4, 3.4, 0.5), z, 2.2, 2)),
    handle: slab(plan(x + 82, front + 3.4, 2.4, 2, 0.6), doorBottom + 8, 22, 2, 0.3),
    plate: slab(plan(x + 10, front, 34, 0.8, 0.4), 62, 8.6, 2),
    plateScrews: dots([[x + 12, front + 0.8, 66.3], [x + 42, front + 0.8, 66.3]]),
    plateAt: sideMatrix([x + 27, front + 0.8], 65.4, P, "left"),
    dialAt: sideMatrix([x + 62, front], 63, P, "left"),
    doorTop,
  };
}

export const VAULTS = {
  pmb: vaultKit(W.VAULTS.pmb, false),
  dept: vaultKit(W.VAULTS.dept, false),
  seb: vaultKit(W.VAULTS.seb, true),
};

/** SEB's two private-data drawers. The panel is built once at rest; the tray is rebuilt as it opens. */
export const DRAWERS = (() => {
  const x = W.VAULTS.seb;
  const zs = [20.4, 37.2];
  return zs.map((z) => {
    const panel = plan(x + 8, W.VAULT_FRONT, W.VAULT_W - 16, 2.2, 1);
    return {
      z,
      h: 13.6,
      x0: x + 10,
      panel: slab(panel, z, 13.6, 3, 0.4),
      inner: faceRect(x + 11.4, x + W.VAULT_W - 11.4, z + 2.6, z + 11, W.VAULT_FRONT + 2.2),
      pull: slab(plan(x + 36, W.VAULT_FRONT + 2.2, 24, 2.2, 0.6), z + 5.2, 3.2, 2, 0.3),
      pullPosts: [x + 38, x + 56].map((px) => slab(plan(px, W.VAULT_FRONT + 2.2, 2, 2.2, 0.4), z + 5.2, 3.2, 2)),
      screws: dots([[x + 11.4, W.VAULT_FRONT + 2.2, z + 6.8], [x + W.VAULT_W - 11.4, W.VAULT_FRONT + 2.2, z + 6.8]]),
      trayW: W.VAULT_W - 20,
    };
  });
})();

/** The mail slot on the SEB vault's lower body, where the envelope goes in. */
export const INTAKE = (() => {
  const x0 = W.VAULT_X - 7;
  const x1 = W.VAULT_X + 7;
  const y = W.SLOT_Y;
  return {
    slot: faceRect(x0, x1, 3.4, 9.6, y),
    hood: slab(plan(x0 - 2, y, x1 - x0 + 4, 2, 0.8), 10.2, 1.8, 2, 0.2),
    hoodSides: slab(plan(x0 - 2, y, 2, 2, 0.4), 3, 9, 2) ,
    sill: slab(plan(x0 - 2, y, x1 - x0 + 4, 2.6, 0.8), 0, 3.2, 2, 0.2),
    // the slot's dark mouth, drawn flat on the face
    mouth: pathOf([at([x0, y + 0.1, 3.4]), at([x1, y + 0.1, 3.4]), at([x1, y + 0.1, 9.6]), at([x0, y + 0.1, 9.6])], true),
  };
})();

// ---- Channel bus and orderer ---------------------------------------------------------------------------------------------------
export const BUS = (() => {
  const y0 = W.BUS_Y - W.BUS_W / 2;
  const y1 = W.BUS_Y + W.BUS_W / 2;
  const taps = [W.VAULTS.pmb, W.VAULTS.dept, W.VAULTS.seb].map((v) => W.slotX(v, W.NEW_SLOT));
  const gap = 6;
  // the back rail is broken at every tap so a block can turn out of the track
  const segments: [number, number][] = [];
  let from = W.BUS_X0;
  for (const tap of [...taps].sort((a, b) => a - b)) {
    segments.push([from, tap - gap]);
    from = tap + gap;
  }
  segments.push([from, W.BUS_X1]);
  const span = (a: number, b: number) => plan(a, 0, b - a, W.RAIL_T, 0.6);
  return {
    floor: slab(plan(W.BUS_X0, y0, W.BUS_X1 - W.BUS_X0, W.BUS_W, 1.2), 0, W.BUS_Z, 3),
    sleepers: Array.from({ length: Math.floor((W.BUS_X1 - W.BUS_X0) / 14) }, (_, i) => W.BUS_X0 + 10 + i * 14)
      .filter((x) => !taps.some((t) => Math.abs(x - t) < 8) && Math.abs(x - W.ORDERER_X) > 12)
      .map((x) => lineOnTop([x, y0 + 2.4], [x, y1 - 2.4], W.BUS_Z, P))
      .join(""),
    backRail: segments.map(([a, b]) => slab({ ...span(a, b), y: y0 }, 0, 2.4, 2, 0.3)),
    frontRail: slab(plan(W.BUS_X0, y1 - W.RAIL_T, W.BUS_X1 - W.BUS_X0, W.RAIL_T, 0.6), 0, 2.4, 2, 0.3),
    endStops: [
      slab(plan(W.BUS_X0 - 3, y0, 3, W.BUS_W, 0.8), 0, 5, 2, 0.3),
      slab(plan(W.BUS_X1, y0, 3, W.BUS_W, 0.8), 0, 5, 2, 0.3),
    ],
    endDots: dots([[W.BUS_X0 - 1.5, W.BUS_Y, 5], [W.BUS_X1 + 1.5, W.BUS_Y, 5]]),
    taps: taps.map((x) => outline(plan(x - 4, y0 - 6, 8, 6, 0.6), 0.4, 2)),
    tapRails: taps.map((x) => line3([x - 4, y0, 0.6], [x - 4, y0 - 6, 0.6]) + line3([x + 4, y0, 0.6], [x + 4, y0 - 6, 0.6])).join(""),
  };
})();

export const ORDERER = (() => {
  const x = W.ORDERER_X;
  const colY = W.BUS_Y - W.BUS_W / 2 - 13; // stands behind the bus, in the gap between two vaults
  const col = plan(x - 7, colY, 14, 11, 1.4);
  const armY = col.y + col.d;
  const arm = plan(x - 7, armY, 14, W.BUS_Y + W.BUS_W / 2 + 9 - armY, 1.4);
  const foot = plan(col.x - 2.6, col.y - 2.6, col.w + 5.2, col.d + 5.2, 1.8);
  const headAt: [number, number] = [x, W.BUS_Y];
  return {
    halo: haloOf(plan(col.x, col.y, col.w, arm.y + arm.d - col.y, 2), 0, 6, P),
    foot: slab(foot, 0, 1.6, 3, 0.3),
    footScrews: dots([
      [foot.x + 3, foot.y + foot.d - 1, 1.6],
      [foot.x + foot.w - 3, foot.y + foot.d - 1, 1.6],
    ]),
    col: slab(col, 1.6, W.PRESS_Z - 1.6, 3, 0.6),
    colBands: sideSeam(col, 14, P, 3) + sideSeam(col, 30, P, 3),
    colPlate: faceRect(col.x + 3, col.x + col.w - 3, 6, 11, col.y + col.d),
    arm: slab(arm, W.PRESS_Z - 8, 8, 3, 0.7),
    armSeam: sideSeam(arm, W.PRESS_Z - 4, P, 3),
    armTop: [0, 1, 2].map((i) => lineOnTop([arm.x, arm.y + 6 + i * 6], [arm.x + arm.w, arm.y + 6 + i * 6], W.PRESS_Z, P)).join(""),
    cylinder: drum(headAt[0], headAt[1], 5.4, W.PRESS_Z, 7, 26, 0.5),
    cylinderSeam: sideArc(headAt[0], headAt[1], 5.4, W.PRESS_Z + 3.4, P, 16),
    cylinderCap: drum(headAt[0], headAt[1], 3, W.PRESS_Z + 7, 2.4, 20, 0.3),
    collar: drum(headAt[0], headAt[1], 5, W.PRESS_Z - 8 - 2.2, 2.2, 22, 0.3),
    ramR: 2.4,
  };
})();

export const TALLY = (() => {
  const t = W.TALLY;
  const postL = plan(t.x, t.y - 1, 6, t.d + 2, 1);
  const postR = plan(t.x + t.w - 6, t.y - 1, 6, t.d + 2, 1);
  const panel = plan(t.x + 6, t.y + 2, t.w - 12, 5, 1);
  const face = panel.y + panel.d;
  return {
    halo: haloOf(plan(t.x, t.y - 4, t.w, t.d + 8, 2), 0, 8, P),
    footL: slab(plan(postL.x - 3, postL.y - 4, 12, 18, 2), 0, 2, 3, 0.3),
    footR: slab(plan(postR.x - 3, postR.y - 4, 12, 18, 2), 0, 2, 3, 0.3),
    postL: slab(postL, 2, W.TALLY_PANEL_Z + W.TALLY_PANEL_H + 6, 2, 0.5),
    postR: slab(postR, 2, W.TALLY_PANEL_Z + W.TALLY_PANEL_H + 6, 2, 0.5),
    postLines: sideSeam(postL, 14, P, 2) + sideSeam(postR, 14, P, 2),
    panel: slab(panel, W.TALLY_PANEL_Z, W.TALLY_PANEL_H, 3, 0.8),
    bezel: faceRect(panel.x + 3, panel.x + panel.w - 3, W.TALLY_PANEL_Z + 3, W.TALLY_PANEL_Z + W.TALLY_PANEL_H - 3, face),
    screenAt: sideMatrix([panel.x + 4, face], W.TALLY_PANEL_Z + W.TALLY_PANEL_H - 4, P, "left"),
    screenW: panel.w - 8,
    screenH: W.TALLY_PANEL_H - 8,
    capL: slab(plan(postL.x - 0.8, postL.y - 0.8, postL.w + 1.6, postL.d + 1.6, 1), W.TALLY_PANEL_Z + W.TALLY_PANEL_H + 8, 1.6, 2),
    capR: slab(plan(postR.x - 0.8, postR.y - 0.8, postR.w + 1.6, postR.d + 1.6, 1), W.TALLY_PANEL_Z + W.TALLY_PANEL_H + 8, 1.6, 2),
    lamp: dots([[panel.x + panel.w - 6, face, W.TALLY_PANEL_Z + 1.7]]),
    // the connector box at the foot of the board, where its cable plugs in
    box: slab(plan(t.x + t.w / 2 - 6, t.y + t.d + 1, 12, 8, 1), 0, 6, 3, 0.4),
    boxRules: lineOnTop([t.x + t.w / 2 - 4, t.y + t.d + 6.8], [t.x + t.w / 2 + 4, t.y + t.d + 6.8], 6, P),
    cableFrom: at([t.x + t.w / 2, t.y + t.d + 9, 3]),
    cableVia: [at([t.x + t.w / 2, -40, 0.8]), at([W.BUS_X0 - 1.5, -40, 0.8])],
    cableTo: at([W.BUS_X0 - 1.5, W.BUS_Y + W.BUS_W / 2, 3]),
  };
})();

// ---- A moving block and the ticket, built at the origin of their own plans ------------------------------------------------
export const BLOCK = (() => {
  const p = plan(-W.BLOCK_W / 2, -W.BLOCK_D / 2, W.BLOCK_W, W.BLOCK_D, 0.8);
  return {
    body: slab(p, 0, W.BLOCK_H, 2, 0.3),
    edge: line3([p.x + p.w, p.y + p.d, 2.4], [p.x + p.w, p.y + p.d, W.BLOCK_H - 2.4]),
    top: lineOnTop([p.x + 1, 0], [p.x + p.w - 1, 0], W.BLOCK_H, P),
  };
})();

export const TICKET = (() => {
  const p = plan(-3, -4, 6, 8, 0.6);
  return {
    body: slab(p, 0, 9, 2, 0.3),
    stripe: lineOnTop([p.x + 1.2, p.y + 2.4], [p.x + p.w - 1.2, p.y + 2.4], 9, P) + lineOnTop([p.x + 1.2, p.y + 4.2], [p.x + p.w - 2, p.y + 4.2], 9, P),
  };
})();

// ---- The packet the data rides in -----------------------------------------------------------------------------------------------
export const PACKET = (() => {
  const w = 22;
  const d = 16;
  const p = plan(-w / 2, -d / 2, w, d, 1.8);
  const top = 5.4;
  const face = d / 2;
  return {
    halo: haloOf(p, 0, 2, P),
    body: slab(p, 0, top, 3, 0.5),
    edge: outline(insetPlan(p, 1.6), top, 3),
    clip: slab(plan(-4, -d / 2 - 0.1, 8, 1.4, 0.4), 1.6, 2, 2),
    // what it carries (one of three): a picture of the ballot, detected marks and the token, or a sealed envelope
    image: outline(plan(-7, -5, 7.6, 10, 0.4), top, 2) + [-2.8, 0, 2.8].map((v) => ring(4.6, v, 1.1, top, P, 10)).join(""),
    data: [-3.4, 0, 3.4].map((v) => lineOnTop([-8, v], [0.4, v], top, P)).join("") + outline(plan(3.2, -4.8, 5, 5, 0), top, 2) + ring(5.7, 3.2, 1, top, P, 10),
    sealed: onTop([[-8.4, -5.4], [0, 0.6], [8.4, -5.4]], top, P) + outline(plan(-8.4, -5.4, 16.8, 10.8, 0.6), top, 2),
    seal: dots([[0, 0.6, top + 0.2]]),
    sealRing: ring(0, 0.6, 2.3, top, P, 14),
    face,
  };
})();

