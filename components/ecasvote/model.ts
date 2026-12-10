import {
  BED_Z,
  BLOCK_IN_Y,
  BUS_Y,
  CONDUIT_Y,
  FEED_AT,
  GATE_AT,
  KEPT,
  OMR_AT,
  OMR_BED_Z,
  ORDERER_X,
  REVIEW_CX,
  ROWS,
  ROW0,
  ROW_GAP,
  SCAN_AT,
  BD,
  STAMP_DOWN,
  STAMP_UP,
  VAULTS,
  VAULT_X,
  SLOT_Y,
  slotX,
} from "./world";

/**
 * The truth of the figure. Every moving part reads one number, the story clock `t`,
 * and `sceneAt(t)` is a pure function of it: step k plays from t = k − 1 to t = k.
 * Nothing here knows about the DOM, so the same model drives the first paint, the loop,
 * a click on a step and a rewind.
 */

export interface Step {
  name: string;
  /** What happens, in the words of the thesis. */
  note: string;
  /** The endpoint or call this step makes, if it makes one. */
  call?: string;
}

export const STEPS: Step[] = [
  { name: "Voter shades ballot", note: "The voter shades a paper ballot: a structured layout with a QR token. The paper stays as the physical record." },
  { name: "Admin scans ballot", note: "The SEB Admin scans or uploads the ballot in the web frontend." },
  { name: "Image to gateway", note: "The frontend sends the image to the Node.js Gateway API.", call: "POST /scanner/scan-image" },
  { name: "Gateway to OMR worker", note: "The gateway relays the image to the OMR Worker (OpenCV) with the ballot template.", call: "POST /scan" },
  { name: "OMR returns selections", note: "The OMR Worker returns the detected selections and the QR token data." },
  {
    name: "Voter reviews on screen",
    note: "The voter checks the on-screen selections against their paper ballot. The review screen has a Rescan ballot button and a Confirm button. This is the only step where the voter touches the system, and it is the integrity gate. The admin's screen just waits.",
  },
  { name: "Voter confirms vote", note: "The voter taps Confirm on the review screen. The admin does not confirm; they wait for the voter.", call: "POST /scanner/confirm-vote" },
  {
    name: "Gateway calls chaincode",
    note: "The gateway calls chaincode RegisterVoter and CastVoteEncrypted on Hyperledger Fabric, endorsed by Org1MSP only. Org1MSP alone holds the private data collections pdcVoters and pdcBallots.",
  },
  { name: "Chaincode returns txId", note: "The chaincode validates the token, records the encrypted vote and returns a txId." },
  { name: "Orderer cuts blocks", note: "The orderer (etcdraft) packs transactions into blocks and sends them to all peers. Every peer holds the same ledger." },
];

export const LAST = STEPS.length;

/** A placeholder, shown with the word "sample". Not a real transaction. */
export const SAMPLE_TXID = "7c1e5a0b…d94b";

/** Demo numbers for the tally board. They are labelled demo on the board and in the caption. */
export const DEMO_TALLY = [12, 9, 7];

export const stepAt = (t: number) => Math.min(LAST, Math.max(1, Math.ceil(t - 1e-6)));

export const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));
const smooth = (x: number) => {
  const u = clamp(x);
  return u * u * (3 - 2 * u);
};
/** 0 before `a`, 1 after `b`, eased between. */
export const win = (t: number, a: number, b: number) => smooth((t - a) / (b - a));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

type Point = [number, number, number];
const along = (points: Point[], u: number): Point => {
  const lengths: number[] = [];
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    const length = Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1], points[i][2] - points[i - 1][2]);
    lengths.push(length);
    total += length;
  }
  let want = clamp(u) * total;
  for (let i = 0; i < lengths.length; i++) {
    if (want <= lengths[i] || i === lengths.length - 1) {
      const f = lengths[i] ? want / lengths[i] : 0;
      return [lerp(points[i][0], points[i + 1][0], f), lerp(points[i][1], points[i + 1][1], f), lerp(points[i][2], points[i + 1][2], f)];
    }
    want -= lengths[i];
  }
  return points[points.length - 1];
};

// ---- The carrier: one packet that rides the conduit --------------------------------------
const PACKET_Z = 3;
const HOVER: Point = [SCAN_AT[0], SCAN_AT[1], BED_Z + 7];
const FROM_BALLOT: Point = [SCAN_AT[0], SCAN_AT[1], BED_Z + 1.6];
const AT_SCANNER: Point = [SCAN_AT[0], CONDUIT_Y, PACKET_Z];
const AT_REVIEW: Point = [REVIEW_CX, CONDUIT_Y, PACKET_Z];
const AT_OMR: Point = [OMR_AT[0], CONDUIT_Y, PACKET_Z];
const AT_GATE: Point = [GATE_AT, CONDUIT_Y, PACKET_Z];
const ON_BED: Point = [OMR_AT[0], OMR_AT[1] + 4, OMR_BED_Z + 1.6];
const CORNER: Point = [VAULT_X, CONDUIT_Y, PACKET_Z];
const AT_SLOT: Point = [VAULT_X, SLOT_Y + 1, PACKET_Z + 2];

/** Carrier keyframes: [from, to, path]. Between segments the packet rests where the last one ended. */
const CARRIER: [number, number, Point[]][] = [
  [2.0, 2.22, [FROM_BALLOT, HOVER]],
  [2.22, 2.5, [HOVER, [SCAN_AT[0], 84, 13], AT_SCANNER]],
  [2.5, 2.96, [AT_SCANNER, AT_GATE]],
  [3.05, 3.42, [AT_GATE, AT_OMR]],
  [3.42, 3.8, [AT_OMR, [OMR_AT[0], 88, OMR_BED_Z + 5], ON_BED]],
  [4.64, 4.76, [ON_BED, [OMR_AT[0], 88, OMR_BED_Z + 5], AT_OMR]],
  [4.76, 5.0, [AT_OMR, AT_GATE]],
  [5.05, 5.66, [AT_GATE, AT_REVIEW]],
  [6.34, 6.86, [AT_REVIEW, AT_GATE]],
  [7.0, 7.3, [AT_GATE, CORNER]],
  [7.3, 7.86, [CORNER, [VAULT_X, SLOT_Y + 10, PACKET_Z]]],
  [7.86, 8.0, [[VAULT_X, SLOT_Y + 10, PACKET_Z], AT_SLOT]],
];

export interface Carrier {
  at: Point;
  opacity: number;
  /** 0 image of the ballot, 1 detected selections and token data, 2 sealed envelope. */
  kind: 0 | 1 | 2;
}

function carrierAt(t: number): Carrier {
  let at: Point = FROM_BALLOT;
  for (const [t0, t1, path] of CARRIER) {
    if (t >= t1) at = path[path.length - 1];
    else if (t >= t0) {
      at = along(path, win(t, t0, t1));
      break;
    } else break;
  }
  // On the OMR bed the packet unpacks into the picture of the ballot, and packs the result up again.
  const unpacked = win(t, 3.78, 3.86) * (1 - win(t, 4.58, 4.64));
  const opacity = win(t, 2.0, 2.1) * (1 - win(t, 7.9, 8.0)) * (1 - unpacked);
  const kind = t < 4.6 ? 0 : t < 6.9 ? 1 : 2;
  return { at, opacity, kind };
}

// ---- Everything else ------------------------------------------------------------------------
export interface Scene {
  step: number;
  /** How far the ballot has slid from the feed tray toward the scanner bed, in x. */
  ballotDx: number;
  /** Shaded-ness of each contest's mark, 0 to 1. */
  shaded: number[];
  /** Light bar of the scanner: world y on the ballot, or null when off. */
  scanLine: number | null;
  carrier: Carrier;
  /** Opacity of the ballot image drawn on the OMR bed. */
  decal: number;
  /** World y of the reading head's light line, and which rows it has passed. */
  head: number;
  headLit: number;
  omrRows: number[];
  /** Selections on the review screen, 0 to 1, and the paper ballot glowing in step with it. */
  screen: number;
  compare: number;
  /** Confirm button travel 0 to 1, and the integrity gate 0 closed to 1 open. */
  button: number;
  gate: number;
  /** Combination dial on the SEB door, in degrees. */
  dial: number;
  drawers: [number, number];
  ticket: { at: Point; opacity: number };
  stamp: number;
  /** The three new blocks, in the order pmb, dept, seb. */
  blocks: { at: Point; opacity: number }[];
  tally: number;
  gatewayLamp: number;
}

const BLOCK_Z = 0.6;
const blockTargets = [VAULTS.pmb, VAULTS.dept, VAULTS.seb].map((vault) => slotX(vault, KEPT));
const BLOCK_SPAN: [number, number][] = [
  [9.55, 9.76],
  [9.55, 9.74],
  [9.55, 9.86],
];

function blockAt(index: number, t: number): { at: Point; opacity: number } {
  const [t0, t1] = BLOCK_SPAN[index];
  const x = blockTargets[index];
  const along1 = win(t, t0, t1);
  const into = win(t, t1, t1 + 0.15);
  const bx = lerp(ORDERER_X, x, along1);
  const by = lerp(BUS_Y, BLOCK_IN_Y, into);
  return { at: [bx, by, BLOCK_Z], opacity: win(t, 9.46, 9.52) };
}

export function sceneAt(t: number): Scene {
  const rowY = (row: number) => OMR_AT[1] - BD / 2 + ROW0 + row * ROW_GAP;
  const head = lerp(10, 82, win(t, 4.0, 4.42)) - lerp(0, 72, win(t, 4.46, 4.62));
  const omrRows = Array.from({ length: ROWS }, (_, row) => win(head, rowY(row) - 3, rowY(row) + 1) * (1 - win(t, 4.55, 4.65)) * win(t, 3.78, 3.9));

  const stampT = win(t, 9.34, 9.42) - win(t, 9.46, 9.56);
  const ticketPath = lerp(slotX(VAULTS.seb, KEPT), ORDERER_X, win(t, 9.0, 9.34));
  const ticketY = lerp(BLOCK_IN_Y, BUS_Y, win(t, 8.58, 8.8));
  const ticketOpacity = win(t, 8.58, 8.64) * (1 - win(t, 9.4, 9.46));

  return {
    step: stepAt(t),
    ballotDx: (SCAN_AT[0] - FEED_AT[0]) * win(t, 1.0, 1.5),
    shaded: Array.from({ length: ROWS }, (_, row) => win(t, 0.08 + row * 0.16, 0.22 + row * 0.16)),
    scanLine: t > 1.5 && t < 1.98 ? lerp(SCAN_AT[1] - BD / 2 + 1, SCAN_AT[1] + BD / 2 - 1, win(t, 1.52, 1.95)) : null,
    carrier: carrierAt(t),
    decal: win(t, 3.74, 3.86) * (1 - win(t, 4.56, 4.66)),
    head,
    headLit: win(t, 3.9, 4.0) * (1 - win(t, 4.42, 4.5)),
    omrRows,
    screen: win(t, 5.6, 5.85) * (1 - win(t, 6.9, 7.0)),
    compare: win(t, 5.7, 5.95) * (1 - win(t, 6.3, 6.4)),
    button: win(t, 6.08, 6.2) - win(t, 6.24, 6.36),
    gate: win(t, 6.5, 7.0) - win(t, 7.7, 7.95),
    dial: 90 * win(t, 8.0, 8.3) - 34 * win(t, 8.34, 8.5),
    drawers: [win(t, 8.34, 8.52) - win(t, 8.6, 8.78), win(t, 8.4, 8.58) - win(t, 8.66, 8.84)],
    ticket: { at: [ticketPath, ticketY, 0.6], opacity: ticketOpacity },
    stamp: lerp(STAMP_UP, STAMP_DOWN, stampT),
    blocks: [0, 1, 2].map((index) => blockAt(index, t)),
    tally: win(t, 9.9, 9.98),
    gatewayLamp: Math.max(win(t, 2.9, 3.0) - win(t, 3.1, 3.2), win(t, 4.9, 5.0) - win(t, 5.1, 5.2), win(t, 6.8, 6.9) - win(t, 7.0, 7.1)),
  };
}

/** Which stations are the subject of this step. The page lights them. */
export const FOCUS: Record<number, string[]> = {
  1: ["ballot", "feed"],
  2: ["ballot", "scanner"],
  3: ["scanner", "gateway"],
  4: ["gateway", "omr"],
  5: ["omr"],
  6: ["review", "ballot"],
  7: ["review", "gate"],
  8: ["gateway", "seb"],
  9: ["seb"],
  10: ["orderer", "bus", "pmb", "dept", "seb"],
};

export function readoutOf(t: number): string {
  const step = stepAt(t);
  const head = `${step} of ${LAST} · ${STEPS[step - 1].name}`;
  return step >= 9 && t > 8.75 ? `${head}\ntxId ${SAMPLE_TXID} · sample` : head;
}

export function spokenOf(t: number): string {
  const step = stepAt(t);
  return `Step ${step} of ${LAST}: ${STEPS[step - 1].name}. ${STEPS[step - 1].note}`;
}
