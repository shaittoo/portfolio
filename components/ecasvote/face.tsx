import * as React from "react";

/**
 * A combination dial drawn in the plane of a vault door. Local units are world units: the group
 * it sits in is a `sideMatrix`, so a circle here is a true circle on the face and a rotation is a
 * true turn of the dial.
 */
const R_OUT = 7;
const R_FACE = 5.6;

const ticks = (() => {
  const out: string[] = [];
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const long = i % 6 === 0;
    const r0 = R_FACE - (long ? 1.8 : 1.0);
    out.push(`M${(Math.sin(a) * r0).toFixed(2)} ${(-Math.cos(a) * r0).toFixed(2)}L${(Math.sin(a) * R_FACE).toFixed(2)} ${(-Math.cos(a) * R_FACE).toFixed(2)}`);
  }
  return out.join("");
})();

export function dials() {
  return (
    <>
      <circle className="ecv-disc" r={R_OUT} />
      <circle className="iso-line" data-tone="faint" r={R_OUT - 0.9} fill="none" />
      <circle className="ecv-disc-face" r={R_FACE} />
      <path className="iso-line" data-tone="mid" d={ticks} />
      <g data-role="dial-pointer">
        <line className="iso-line" data-tone="lit" x1={0} y1={0} x2={0} y2={-R_FACE + 0.6} />
      </g>
      <circle className="ecv-disc" r={1.2} />
    </>
  );
}
