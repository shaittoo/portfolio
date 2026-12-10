import * as React from "react";
import { Dots, FaceText, Line, Solid } from "../iso/react/draw";
import { dials } from "./face";
import {
  BENCH,
  BLOCK,
  BUS,
  CONDUIT,
  DRAWERS,
  FEED,
  GATE,
  GATEWAY,
  GANTRY,
  INTAKE,
  LOCAL_DB,
  OMR,
  ORDERER,
  PACKET,
  REVIEW,
  SCANNER,
  TALLY,
  TICKET,
  VAULTS,
  ballotParts,
  type VaultKit,
} from "./geometry";
import { DEMO_TALLY } from "./model";
import * as W from "./world";
import { EcasvoteLive } from "./live";

// Every element prop below carries a stable key: on a large page React streams some props as lazy
// chunks and warns about unkeyed children otherwise.

const BASE = (
  <g key="base">
    <path className="iso-halo" d={BENCH.halo} />
    {BENCH.feet.map((parts, index) => (
      <g key={index}>
        {parts.map((paths, part) => (
          <Solid key={part} paths={paths} tone={part ? "mid" : "lo"} crease="faint" />
        ))}
      </g>
    ))}
    <Solid paths={BENCH.slab} tone="lo" crease="faint" />
    <Line d={BENCH.groove} tone="faint" />
    <Line d={BENCH.screwRings} tone="lo" />
    <Dots points={BENCH.screws} size={0.5} tone="mid" />
    <Solid paths={BENCH.strip} tone="lo" crease="none" />
    <Line d={BENCH.stripMinor} tone="lo" />
    <Line d={BENCH.stripMajor} tone="mid" />
    <Solid paths={BENCH.label} tone="lo" crease="none" />
    <Line d={BENCH.labelEdge} tone="faint" />
    <Line d={BENCH.labelRules} tone="lo" free />
    <Dots points={BENCH.labelScrews} size={0.45} tone="mid" />
  </g>
);

const CONDUIT_ART = (
  <g key="conduit">
    <path className="ecv-channel" d={CONDUIT.bed.fill} />
    <Line d={CONDUIT.bed.outline} tone="mid" />
    <Dots points={CONDUIT.centre} size={0.42} tone="lo" />
    {CONDUIT.docks.map((paths, index) => (
      <g key={index}>
        <Solid paths={paths} tone="lo" crease="none" flat />
        <Line d={CONDUIT.dockEdges[index]} tone="faint" />
      </g>
    ))}
  </g>
);

// ---- Vaults ------------------------------------------------------------------------------------------------------------------------
function Vault({ kit, id, name }: { kit: VaultKit; id: string; name: string }) {
  const { seb } = kit;
  return (
    <g data-st={id}>
      <path className="iso-halo" d={kit.halo} />
      <Solid paths={kit.lower} tone="mid" crease="faint" inner={<Line d={kit.skirt} tone="faint" />} />
      <Solid paths={kit.floor} tone="lo" crease="none" flat />
      {kit.stops.map((paths, index) => (
        <Solid key={index} paths={paths} tone="mid" crease="faint" />
      ))}
      <Line d={kit.newSlot} tone="faint" dotted />
      {seb ? (
        <>
          <Solid paths={INTAKE.sill} tone="mid" crease="faint" />
          <path className="ecv-slot" d={INTAKE.mouth} />
          <Line d={INTAKE.slot} tone="lo" />
          <Solid paths={INTAKE.hood} tone="mid" crease="faint" />
        </>
      ) : null}
      {kit.cards.map((paths, index) => (
        <Solid key={index} paths={paths} tone="hi" crease="faint" />
      ))}
      <Line d={kit.cardEdges} tone="faint" />
      <Solid paths={kit.upper} tone="mid" crease="faint" />
      {kit.louvers.map((paths, index) => (
        <Solid key={index} paths={paths} tone="lo" crease="none" />
      ))}
      <Solid paths={kit.cap} tone="mid" crease="faint" inner={<Line d={kit.capSeam} tone="faint" />} />
      <Line d={kit.slotOutline} tone="lo" />
      <Solid paths={kit.cartridge} tone="hi" crease="faint" />
      <Line d={kit.cartridgeRibs} tone="lo" />
      <Line d={kit.cartridgeLabel} tone="lo" free />
      <Solid paths={kit.cartridgeTab} tone="mid" crease="faint" />
      {kit.hinges.map((paths, index) => (
        <Solid key={index} paths={paths} tone="mid" crease="faint" />
      ))}
      <Solid paths={kit.door} tone="hi" crease="faint" />
      <Line d={kit.doorInner} tone="faint" />
      <Dots points={kit.doorScrews} size={0.5} tone="mid" />
      {kit.handlePosts.map((paths, index) => (
        <Solid key={index} paths={paths} tone="mid" crease="none" />
      ))}
      <Solid paths={kit.handle} tone="mid" crease="faint" />
      <Solid paths={kit.plate} tone="lo" crease="none" />
      <Dots points={kit.plateScrews} size={0.4} tone="mid" />
      <FaceText transform={kit.plateAt} size={4.4} tone="hi" anchor="middle">
        {name}
      </FaceText>
      <g transform={kit.dialAt}>{dials()}</g>
      {seb
        ? DRAWERS.map((drawer, index) => (
            <g key={index} data-role={`drawer-${index}`} data-st="seb">
              <g data-role={`tray-${index}`} />
              <g data-role={`panel-${index}`}>
                <Solid paths={drawer.panel} tone="hi" crease="faint" />
                <Line d={drawer.inner} tone="faint" />
                <Solid paths={drawer.pull} tone="mid" crease="faint" />
                {drawer.pullPosts.map((paths, post) => (
                  <Solid key={post} paths={paths} tone="mid" crease="none" />
                ))}
                <Dots points={drawer.screws} size={0.45} tone="mid" />
              </g>
            </g>
          ))
        : null}
    </g>
  );
}

const PMB = <Vault key="pmb" kit={VAULTS.pmb} id="pmb" name="PMB" />;
const DEPT = <Vault key="dept" kit={VAULTS.dept} id="dept" name="DEPT" />;
const SEB = <Vault key="seb" kit={VAULTS.seb} id="seb" name="SEB" />;

// ---- Tally board -----------------------------------------------------------------------------------------------------------
const TALLY_ART = (
  <g key="tally" data-st="tally">
    <path className="iso-halo" d={TALLY.halo} />
    <Solid paths={TALLY.footL} tone="lo" crease="faint" />
    <Solid paths={TALLY.footR} tone="lo" crease="faint" />
    <Solid paths={TALLY.box} tone="mid" crease="faint" />
    <Line d={TALLY.boxRules} tone="lo" free />
    <Solid paths={TALLY.postL} tone="mid" crease="faint" />
    <Solid paths={TALLY.postR} tone="mid" crease="faint" />
    <Line d={TALLY.postLines} tone="faint" />
    <Solid paths={TALLY.capL} tone="mid" crease="faint" />
    <Solid paths={TALLY.capR} tone="mid" crease="faint" />
    <Solid paths={TALLY.panel} tone="hi" crease="faint" />
    <Line d={TALLY.bezel} tone="lo" />
    <g transform={TALLY.screenAt}>
      <rect className="ecv-glass" x={0} y={0} width={TALLY.screenW} height={TALLY.screenH} rx={1.6} />
      {DEMO_TALLY.map((count, row) => (
        <g key={row}>
          <rect className="ecv-bar" x={5} y={9 + row * 11.6} width={count * 3.9} height={4.4} rx={0.6} />
          <text className="ecv-digit" x={TALLY.screenW - 5} y={13.4 + row * 11.6} textAnchor="end" fontSize={7}>
            {count}
          </text>
        </g>
      ))}
      <text className="ecv-digit ecv-digit-small" x={TALLY.screenW - 4} y={5.2} textAnchor="end" fontSize={3.4}>
        DEMO
      </text>
    </g>
    <Dots points={TALLY.lamp} size={0.7} tone="hi" />
    <g data-role="tally-lamp" opacity={0}>
      <Dots points={TALLY.lamp} size={1.3} tone="hi" />
    </g>
  </g>
);

// ---- Bus and orderer ---------------------------------------------------------------------------------------------------
const BUS_FLOOR = (
  <g key="bus-floor" data-st="bus">
    <Solid paths={BUS.floor} tone="lo" crease="none" />
    <Line d={BUS.sleepers} tone="faint" />
    {BUS.taps.map((d, index) => (
      <Line key={index} d={d} tone="lo" />
    ))}
    <Line d={BUS.tapRails} tone="lo" />
  </g>
);

const BUS_BACK = (
  <g key="bus-back" data-st="bus">
    {BUS.backRail.map((paths, index) => (
      <Solid key={index} paths={paths} tone="mid" crease="faint" />
    ))}
    {BUS.endStops.map((paths, index) => (
      <Solid key={index} paths={paths} tone="mid" crease="faint" />
    ))}
    <Dots points={BUS.endDots} size={0.5} tone="mid" />
  </g>
);

const BUS_FRONT = (
  <g key="bus-front" data-st="bus">
    <Solid paths={BUS.frontRail} tone="mid" crease="faint" />
  </g>
);

const PRESS_BACK = (
  <g key="press-back" data-st="orderer">
    <path className="iso-halo" d={ORDERER.halo} />
    <Solid paths={ORDERER.foot} tone="lo" crease="faint" />
    <Dots points={ORDERER.footScrews} size={0.45} tone="mid" />
    <Solid paths={ORDERER.col} tone="mid" crease="faint" inner={<Line d={ORDERER.colBands} tone="faint" />} />
    <Line d={ORDERER.colPlate} tone="lo" />
  </g>
);

const PRESS_FRONT = (
  <g key="press-front" data-st="orderer">
    <Solid paths={ORDERER.arm} tone="hi" crease="faint" inner={<Line d={ORDERER.armSeam} tone="faint" />} />
    <Line d={ORDERER.armTop} tone="lo" />
    <Solid paths={ORDERER.cylinder} tone="mid" crease="faint" inner={<Line d={ORDERER.cylinderSeam} tone="faint" />} />
    <Solid paths={ORDERER.cylinderCap} tone="hi" crease="faint" />
    <Solid paths={ORDERER.collar} tone="mid" crease="faint" />
  </g>
);

const NEW_BLOCK = (
  <>
    <Solid paths={BLOCK.body} tone="hi" crease="faint" lit />
    <Line d={BLOCK.edge} tone="lit" />
    <Line d={BLOCK.top} tone="lit" />
  </>
);

// ---- Front row --------------------------------------------------------------------------------------------------------------------
const FEED_ART = (
  <g key="feed" data-st="feed">
    <path className="iso-halo" d={FEED.halo} />
    <Solid paths={FEED.body} tone="mid" crease="faint" inner={<Line d={FEED.seam} tone="faint" />} />
    <Line d={FEED.well} tone="faint" />
    <Line d={FEED.seat} tone="lo" dotted />
    {FEED.stops.map((paths, index) => (
      <Solid key={index} paths={paths} tone="mid" crease="faint" />
    ))}
    <Dots points={FEED.screws} size={0.45} tone="mid" />
    {FEED.rails.map((paths, index) => (
      <Solid key={index} paths={paths} tone="lo" crease="none" />
    ))}
  </g>
);

const SCANNER_BACK = (
  <g key="scanner-back" data-st="scanner">
    <path className="iso-halo" d={SCANNER.halo} />
    <Solid paths={SCANNER.body} tone="mid" crease="faint" inner={<Line d={SCANNER.seam} tone="faint" />} />
    <Solid paths={SCANNER.glass} tone="lo" crease="none" flat />
    <Line d={SCANNER.glassEdge} tone="lo" />
    <Line d={SCANNER.glassInner} tone="faint" />
    <Solid paths={SCANNER.back} tone="mid" crease="faint" />
    {SCANNER.hinge.map((paths, index) => (
      <Solid key={index} paths={paths} tone="mid" crease="faint" />
    ))}
    <Line d={SCANNER.panelRules} tone="lo" free />
  </g>
);

const SCANNER_FRONT = (
  <g key="scanner-front" data-st="scanner">
    <Solid paths={SCANNER.right} tone="mid" crease="faint" />
    <Solid paths={SCANNER.lip} tone="mid" crease="faint" />
    <Dots points={SCANNER.screws} size={0.45} tone="mid" />
    <Dots points={SCANNER.lamp} size={0.8} tone="hi" />
  </g>
);

// The ballot, built where it starts, on the feed tray, and slid across with a translate.
const BALLOT_PARTS = ballotParts(W.FEED_AT[0], W.FEED_AT[1], W.BED_Z, W.BALLOT_T);

function BallotPrint({ parts, rowRole, shown = 0 }: { parts: ReturnType<typeof ballotParts>; rowRole: string; shown?: number }) {
  return (
    <>
      <Line d={parts.header} tone="lo" free />
      <Line d={parts.names} tone="lo" free />
      <Line d={parts.footer} tone="lo" free />
      <Line d={parts.cornerMarks} tone="mid" />
      <Line d={parts.qr} tone="mid" />
      <Line d={parts.qrFinders} tone="mid" />
      <Dots points={parts.qrDots} size={0.45} tone="hi" />
      <Line d={parts.bubbles} tone="mid" />
      {parts.marks.map((d, row) => (
        <path key={row} className="ecv-mark" data-role={`${rowRole}-${row}`} d={d} opacity={shown} />
      ))}
    </>
  );
}

const BALLOT = (
  <g key="ballot" data-role="ballot" data-st="ballot">
    {BALLOT_PARTS.sheet ? <Solid paths={BALLOT_PARTS.sheet} tone="hi" crease="faint" /> : null}
    <BallotPrint parts={BALLOT_PARTS} rowRole="ballot-mark" shown={1} />
  </g>
);

const REVIEW_BACK = (
  <g key="review-back" data-st="review">
    <Solid paths={REVIEW.foot} tone="lo" crease="faint" />
    <Dots points={REVIEW.footScrews} size={0.45} tone="mid" />
    <Solid paths={REVIEW.neck} tone="mid" crease="faint" />
    <Solid paths={REVIEW.hinge} tone="mid" crease="faint" />
    <Solid paths={REVIEW.body} tone="hi" crease="faint" inner={<Line d={REVIEW.seam} tone="faint" />} />
    <Line d={REVIEW.topVents} tone="lo" />
    <Line d={REVIEW.bezel} tone="lo" />
    <g transform={REVIEW.screenAt} data-role="screen">
      <rect className="ecv-glass" x={0} y={0} width={REVIEW.screenW} height={REVIEW.screenH} rx={1.6} />
      <ReviewScreen />
    </g>
    <Dots points={REVIEW.lamp} size={0.7} tone="hi" />
  </g>
);

function ReviewScreen() {
  const rows = W.ROWS;
  const w = REVIEW.screenW;
  return (
    <>
      <line className="ecv-ink" x1={4} y1={3.4} x2={24} y2={3.4} />
      <line className="ecv-ink ecv-dim" x1={4} y1={6} x2={17} y2={6} />
      <rect className="ecv-ink ecv-outline" x={w - 12.5} y={2} width={8} height={8} />
      {[[0, 0], [4.8, 0], [0, 4.8], [2.8, 3], [4.2, 5.6], [5.8, 2.1]].map(([u, v], index) => (
        <rect key={index} className="ecv-ink-fill" x={w - 11.7 + u} y={2.8 + v} width={1.4} height={1.4} />
      ))}
      {Array.from({ length: rows }, (_, row) => {
        const y = 10.2 + row * 3.6;
        return (
          <g key={row}>
            <line className="ecv-ink ecv-dim" x1={4} y1={y} x2={14} y2={y} />
            {Array.from({ length: W.COLS }, (_, col) => (
              <circle key={col} className="ecv-ink ecv-outline" cx={24 + col * 8} cy={y} r={1.3} />
            ))}
            <circle className="ecv-tick" data-role={`screen-mark-${row}`} cx={24 + W.PICKS[row] * 8} cy={y} r={0.95} opacity={0} />
          </g>
        );
      })}
      {/* The two buttons on the review screen: rescan the ballot, or confirm the vote. */}
      <rect className="ecv-ink ecv-outline" x={4} y={27.4} width={24} height={6.4} rx={1.2} />
      <text className="ecv-digit ecv-digit-btn" x={16} y={31.7} textAnchor="middle" fontSize={2.7}>
        RESCAN
      </text>
      <g data-role="confirm-btn">
        <rect className="ecv-btn-fill" x={w - 28} y={27.4} width={24} height={6.4} rx={1.2} />
        <text className="ecv-btn-text" x={w - 16} y={31.7} textAnchor="middle" fontSize={2.7}>
          CONFIRM
        </text>
      </g>
    </>
  );
}

const OMR_STATION = (
  <g key="omr" data-st="omr">
    <path className="iso-halo" d={OMR.halo} />
    <Solid paths={OMR.base} tone="mid" crease="faint" inner={<Line d={OMR.seam} tone="faint" />} />
    <Dots points={OMR.screws} size={0.45} tone="mid" />
    <Line d={OMR.stopRule.minor} tone="lo" />
    <Line d={OMR.stopRule.major} tone="mid" />
    {OMR.rails.map((paths, index) => (
      <Solid key={index} paths={paths} tone="lo" crease="faint" />
    ))}
    <Line d={OMR.railGrooves} tone="faint" free />
    <Solid paths={OMR.bed} tone="lo" crease="none" flat />
    <Line d={OMR.bedEdge} tone="lo" />
    <Line d={OMR.templateCorners} tone="faint" />
    <Line d={OMR.templateQr} tone="faint" />
    <Line d={OMR.templateRules} tone="faint" free />
    <Line d={OMR.templateRings} tone="faint" />
  </g>
);

const OMR_IMAGE = (
  <g key="omr-image" data-role="decal" data-st="omr" opacity={0}>
    {OMR.image.sheet ? <Solid paths={OMR.image.sheet} tone="hi" crease="faint" lit /> : null}
    <BallotPrint parts={OMR.image} rowRole="omr-mark" />
  </g>
);

const GANTRY_ART = (
  <g key="gantry" data-role="gantry" data-st="omr">
    {GANTRY.carriages.map((paths, index) => (
      <Solid key={index} paths={paths} tone="mid" crease="faint" />
    ))}
    {GANTRY.posts.map((paths, index) => (
      <Solid key={index} paths={paths} tone="mid" crease="faint" />
    ))}
    <Dots points={GANTRY.postScrews} size={0.45} tone="mid" />
    <g data-role="light-line-host">
      <path className="iso-line ecv-beam" data-tone="lit" data-role="light-line" d={GANTRY.lightLine()} opacity={0} />
    </g>
    <Solid paths={GANTRY.light} tone="hi" crease="faint" />
    <Dots points={GANTRY.lens} size={0.45} tone="hi" />
    <Solid paths={GANTRY.head} tone="hi" crease="faint" />
    <Solid paths={GANTRY.bar} tone="mid" crease="faint" inner={<Line d={GANTRY.barSeam} tone="faint" />} />
    <Line d={GANTRY.barRules} tone="lo" free />
  </g>
);

const DB = (
  <g key="db" data-st="db">
    <path className="iso-halo" d={LOCAL_DB.halo} />
    <Solid paths={LOCAL_DB.flange} tone="lo" crease="faint" />
    <Dots points={LOCAL_DB.flangeScrews} size={0.42} tone="mid" />
    <Solid paths={LOCAL_DB.coupler} tone="mid" crease="faint" />
    <Line d={LOCAL_DB.couplerBands} tone="lo" />
    {LOCAL_DB.discs.map((paths, index) => (
      <Solid key={index} paths={paths} tone="mid" crease="faint" />
    ))}
    <Line d={LOCAL_DB.seams} tone="faint" />
    <Line d={LOCAL_DB.slots} tone="lo" free />
    <Solid paths={LOCAL_DB.cap} tone="mid" crease="faint" />
    <Line d={LOCAL_DB.knurl} tone="lo" />
    <Line d={LOCAL_DB.capRing} tone="faint" />
    <Dots points={LOCAL_DB.lamp} size={0.6} tone="hi" />
  </g>
);

const GATEWAY_ART = (
  <g key="gateway" data-st="gateway">
    <path className="iso-halo" d={GATEWAY.halo} />
    <Solid paths={GATEWAY.plinth} tone="lo" crease="faint" />
    <Solid paths={GATEWAY.body} tone="mid" crease="faint" inner={<Line d={GATEWAY.seams} tone="faint" />} />
    <Line d={GATEWAY.panel} tone="faint" />
    <Line d={GATEWAY.sockets} tone="lo" />
    <Line d={GATEWAY.socketCores} tone="mid" />
    <Dots points={GATEWAY.socketDots} size={0.6} tone="hi" />
    <Dots points={GATEWAY.rivets} size={0.5} tone="mid" />
    <Solid paths={GATEWAY.cap} tone="hi" crease="faint" />
    <Line d={GATEWAY.vents} tone="lo" />
    <g data-role="gateway-lamp" opacity={0}>
      <Dots points={GATEWAY.lampsFlat} size={1.2} tone="hi" />
    </g>
    <Dots points={GATEWAY.lampsFlat} size={0.6} tone="hi" />
  </g>
);

const GATE_ART = (
  <g key="gate" data-st="gate">
    <Solid paths={GATE.foot} tone="lo" crease="faint" />
    <Dots points={GATE.footScrews} size={0.42} tone="mid" />
    <Solid paths={GATE.cradleFoot} tone="lo" crease="faint" />
    <Solid paths={GATE.cradle} tone="mid" crease="faint" />
    <Solid paths={GATE.post} tone="mid" crease="faint" inner={<Line d={GATE.postRing} tone="faint" />} />
    <g data-role="gate-arm" />
    <Solid paths={GATE.postCap} tone="hi" crease="faint" />
  </g>
);

const PACKET_ART = (
  <g key="packet" data-role="packet" opacity={0}>
    <path className="iso-halo" d={PACKET.halo} />
    <Solid paths={PACKET.body} tone="hi" crease="faint" lit />
    <Line d={PACKET.edge} tone="mid" />
    <Solid paths={PACKET.clip} tone="mid" crease="faint" />
    <g data-role="packet-kind-0">
      <Line d={PACKET.image} tone="lit" />
    </g>
    <g data-role="packet-kind-1" opacity={0}>
      <Line d={PACKET.data} tone="lit" free />
    </g>
    <g data-role="packet-kind-2" opacity={0}>
      <Line d={PACKET.sealed} tone="lit" />
      <Line d={PACKET.sealRing} tone="lit" />
      <Dots points={PACKET.seal} size={0.9} tone="hi" />
    </g>
  </g>
);

const TICKET_ART = (
  <g key="ticket" data-role="ticket" opacity={0}>
    <Solid paths={TICKET.body} tone="hi" crease="faint" lit />
    <Line d={TICKET.stripe} tone="lit" free />
  </g>
);

const BLOCKS_ART = [0, 1, 2].map((index) => (
  <g key={`block-${index}`} data-role={`block-${index}`} opacity={0}>
    {NEW_BLOCK}
  </g>
));

const LABEL =
  "An isometric ballot processing rig that shows how eCASVote works. On the front row a paper ballot goes from a feed tray into a scanner, a packet carries its image along a conduit to a gateway box, on to an OMR reading station and back, then to a review screen with Rescan and Confirm buttons that the voter uses. Past an integrity gate the gateway sends a sealed envelope into the SEB vault, one of three vault cabinets that stand at the back. A channel bus runs in front of the vaults with an orderer press on it that stamps new blocks and sends one to every vault's ledger. A tally board shows demo counts.";

export function EcasvoteArt() {
  return (
    <EcasvoteLive
      label={LABEL}
      base={BASE}
      conduit={CONDUIT_ART}
      busFloor={BUS_FLOOR}
      tally={TALLY_ART}
      pmb={PMB}
      dept={DEPT}
      seb={SEB}
      busBack={BUS_BACK}
      pressBack={PRESS_BACK}
      blocks={BLOCKS_ART}
      ticket={TICKET_ART}
      pressFront={PRESS_FRONT}
      busFront={BUS_FRONT}
      feed={FEED_ART}
      scannerBack={SCANNER_BACK}
      ballot={BALLOT}
      scannerFront={SCANNER_FRONT}
      reviewBack={REVIEW_BACK}
      omr={OMR_STATION}
      omrImage={OMR_IMAGE}
      gantry={GANTRY_ART}
      db={DB}
      gateway={GATEWAY_ART}
      packet={PACKET_ART}
      gate={GATE_ART}
    />
  );
}

