import { EcasvoteArt } from "./ecasvote/art";
import "./iso/iso.css";
import "./ecasvote/figure.css";

/**
 * eCASVote as one machine: a ballot processing rig. A paper ballot is scanned, its image goes
 * through a gateway to an OMR reading station and back, the voter checks it on a review screen,
 * the admin confirms, and a sealed envelope goes to the SEB vault. An orderer stamps the block
 * that every peer's ledger then holds.
 *
 * Server component: the geometry runs on the server and the client only moves it.
 */
export default function EcasvoteFigure() {
  return <EcasvoteArt />;
}
