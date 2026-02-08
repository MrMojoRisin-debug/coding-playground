import { PIECE_UNICODE } from "../utils/constants";

export default function Piece({ piece }) {
  if (!piece) return null;
  return (
    <span className="text-5xl leading-none select-none pointer-events-none">
      {PIECE_UNICODE[piece]}
    </span>
  );
}
