// A layered pixel envelope. When its card is hovered, focused or pressed, the
// layers fly apart in 3D: the flap opens, the letter rises and the seal pops out.
export default function ExplodedEnvelope() {
  return (
    <span className="fx-envelope" aria-hidden="true">
      <span className="fx-env-back" />
      <span className="fx-env-paper">
        <i />
        <i />
        <i />
      </span>
      <span className="fx-env-front" />
      <span className="fx-env-flap" />
      <span className="fx-env-seal">&#9829;</span>
    </span>
  );
}
