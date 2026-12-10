import type { Plan } from "../iso/iso-kit";

/**
 * The ballot processing rig, in world units (about 1 px of the real thing).
 * x runs along the bench, y comes toward the viewer, z is up.
 * The front row (feed tray, scanner, review desk, OMR station, gateway) faces the viewer
 * and a conduit runs along its front edge. The Fabric network stands behind it:
 * three vault cabinets on a back row with the channel bus and the orderer in front of them.
 */

export const BASE: Plan = { x: -265, y: -170, w: 520, d: 296, r: 10 };
export const BASE_H = 9;
export const FOOT_H = 5;

// ---- Conduit: the track the data carrier rides -------------------------------------------
export const CONDUIT_Y = 100;
export const CONDUIT_W = 12;
export const VAULT_X = 232; // the conduit turns back toward the SEB vault along this x
export const CONDUIT_FROM = -222;
export const SLOT_Y = -82; // the intake slot is on the lower body's front face

// ---- Ballot ------------------------------------------------------------------------------
export const BW = 48;
export const BD = 72;
export const BALLOT_T = 0.8;
export const FEED_AT: [number, number] = [-217, 48];
export const SCAN_AT: [number, number] = [-136, 48];
export const BED_Z = 8; // top of the feed tray and the scanner glass
/** Five contests, three bubbles each, one shaded per contest. Columns shaded: */
export const PICKS = [1, 0, 2, 1, 0];
export const ROWS = PICKS.length;
export const COLS = 3;
export const ROW0 = 20; // first contest row, measured from the ballot's back edge
export const ROW_GAP = 9.4;
export const COL0 = 20; // first bubble column, from the ballot's left edge
export const COL_GAP = 9;
export const BUBBLE_R = 2.2;

export const markOf = (row: number, col: number): [number, number] => [COL0 + col * COL_GAP, ROW0 + row * ROW_GAP];

// ---- Stations ----------------------------------------------------------------------------
export const FEED: Plan = { x: -252, y: 6, w: 70, d: 84, r: 3 };
export const SCANNER: Plan = { x: -176, y: 6, w: 80, d: 84, r: 3 };

export const OMR: Plan = { x: 8, y: 4, w: 100, d: 84, r: 3 };
export const OMR_AT: [number, number] = [58, 46];
export const OMR_BED_Z = 5;
export const BRIDGE_X0 = 16;
export const BRIDGE_X1 = 100;
export const BRIDGE_Y_HOME = 12;
export const BRIDGE_Y_END = 80;

export const REVIEW_CX = -39;
export const MONITOR: Plan = { x: -75, y: 38, w: 72, d: 8, r: 2 };
export const MONITOR_Z = 24;
export const MONITOR_H = 46;

export const GATEWAY: Plan = { x: 148, y: 8, w: 70, d: 72, r: 4 };
export const GATEWAY_TOP = 44;
export const GATE_AT = 177;

export const DB_AT: [number, number] = [127, 38];
export const DB_R = 10;

export const GATE_PIVOT: [number, number] = [246, 56];
export const GATE_LEN = 24;

// ---- Fabric network ----------------------------------------------------------------------
export const VAULT_W = 96;
export const VAULT_BACK = -150;
export const VAULT_FRONT = -70;
export const LOWER_FRONT = -82;
export const LOWER_H = 18;
export const VAULT_H = 80;
export const VAULTS = { pmb: -102, dept: 22, seb: 146 } as const;
export type VaultId = keyof typeof VAULTS;

export const BUS_Y = -52;
export const BUS_W = 16;
export const BUS_X0 = -160;
export const BUS_X1 = 210;
export const BUS_Z = 0.6;
export const RAIL_T = 2;

export const BLOCK_W = 5;
export const BLOCK_D = 8;
export const BLOCK_H = 10;
export const SLOT_PITCH = 7;
export const KEPT = 5; // blocks already on every ledger
export const slotX = (vault: number, index: number) => vault + 10 + index * SLOT_PITCH;
export const NEW_SLOT = KEPT;
export const BLOCK_IN_Y = -76; // centre of a block sitting in the bay

export const ORDERER_X = 8;
export const PRESS_Z = 52;
export const STAMP_UP = 28;
export const STAMP_DOWN = 11;

export const TALLY: Plan = { x: -250, y: -112, w: 96, d: 10, r: 1.5 };
export const TALLY_PANEL_Z = 26;
export const TALLY_PANEL_H = 52;
