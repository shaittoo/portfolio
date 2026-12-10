import { cylinder, extrude, slabOf, type Plan, type SolidPaths } from "../iso/iso-kit";
import { P } from "./view";
import * as W from "./world";

/**
 * Parts that change shape rather than just position. Each is a few small solids, rebuilt with the
 * kit on the frames where it moves.
 */

const plan = (x: number, y: number, w: number, d: number, r = 0): Plan => ({ x, y, w, d, r });

/** The swing barrier: closed across the conduit at 0, folded back along the bench edge at 1. */
export function gateArm(open: number, z: number, height: number, width: number): SolidPaths {
  const [px, py] = W.GATE_PIVOT;
  const phi = Math.PI * (1 - 0.5 * open);
  const dx = Math.cos(phi);
  const dy = Math.sin(phi);
  const nx = -dy;
  const ny = dx;
  const hw = width / 2;
  const tail = 5;
  const len = W.GATE_LEN;
  const ring: [number, number][] = [
    [px - dx * tail + nx * hw, py - dy * tail + ny * hw],
    [px + dx * len + nx * hw, py + dy * len + ny * hw],
    [px + dx * len - nx * hw, py + dy * len - ny * hw],
    [px - dx * tail - nx * hw, py - dy * tail - ny * hw],
  ];
  return extrude(ring, z, height, P, { bevel: 0.3 });
}

/** The tray behind a drawer's front panel, as long as the drawer is pulled out. */
export function tray(x0: number, width: number, z: number, out: number): SolidPaths[] {
  if (out < 0.08) return [];
  const y = W.VAULT_FRONT;
  return [
    slabOf(plan(x0, y, width, out, 0.6), z + 1, 0.8, P, 2, 0),
    slabOf(plan(x0, y, 1.6, out, 0.4), z + 1.8, 8, P, 2, 0.2),
    slabOf(plan(x0 + width - 1.6, y, 1.6, out, 0.4), z + 1.8, 8, P, 2, 0.2),
  ];
}

/** The orderer's ram and stamp, at a given height of the stamp's underside. */
export function ram(stampZ: number): SolidPaths[] {
  const x = W.ORDERER_X;
  const top = W.PRESS_Z - 8 - 2.2;
  const stampH = 4;
  return [
    cylinder(x, W.BUS_Y, 2.4, stampZ + stampH, top - (stampZ + stampH), P, 18, 0.2),
    slabOf(plan(x - 7, W.BUS_Y - 5.4, 14, 10.8, 1.4), stampZ, stampH, P, 3, 0.4),
  ];
}
