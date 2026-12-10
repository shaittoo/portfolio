import { boxCorners, fitProjection, iso, translateAlong, type Flat, type Point3 } from "../iso/iso-kit";
import { BASE, BASE_H, FOOT_H, GATEWAY, TALLY, VAULTS, VAULT_BACK, VAULT_H, VAULT_W } from "./world";

export const WIDTH = 780;
export const HEIGHT = 440;
export const AZIMUTH = 56;
export const ELEVATION = 30;

const vaultBox = { x: VAULTS.pmb, y: VAULT_BACK, w: VAULTS.seb + VAULT_W - VAULTS.pmb, d: 84, r: 0 };

export const P = fitProjection(
  [
    ...boxCorners(BASE, -BASE_H - FOOT_H, 0),
    ...boxCorners(vaultBox, 0, VAULT_H + 14),
    ...boxCorners(TALLY, 0, 84),
    ...boxCorners(GATEWAY, 0, GATEWAY.y),
  ],
  WIDTH,
  HEIGHT,
  { pad: 22, azimuth: AZIMUTH, elevation: ELEVATION },
);

export const at = (point: Point3): Flat => iso(point, P);
export const shift = (dx: number, dy = 0, dz = 0) => translateAlong(P, [dx, dy, dz]);
