import Piece from "./Piece";
import {
  LIGHT_SQUARE,
  DARK_SQUARE,
  HIGHLIGHT_SELECTED,
  HIGHLIGHT_LEGAL,
  HIGHLIGHT_LAST_MOVE,
  HIGHLIGHT_CHECK,
} from "../utils/constants";

export default function Square({
  piece,
  isLight,
  isSelected,
  isLegalTarget,
  isLastMove,
  isCheck,
  onClick,
  label,
  showFile,
  showRank,
}) {
  const bg = isLight ? LIGHT_SQUARE : DARK_SQUARE;

  let overlay = null;
  if (isSelected) {
    overlay = HIGHLIGHT_SELECTED;
  } else if (isLastMove) {
    overlay = HIGHLIGHT_LAST_MOVE;
  }

  return (
    <div
      className="relative w-full aspect-square flex items-center justify-center cursor-pointer"
      style={{
        backgroundColor: bg,
        boxShadow: overlay ? `inset 0 0 0 100px ${overlay}` : undefined,
      }}
      onClick={onClick}
    >
      {isCheck && (
        <div
          className="absolute inset-0"
          style={{ background: HIGHLIGHT_CHECK }}
        />
      )}
      {isLegalTarget && (
        <div
          className="absolute inset-0"
          style={{
            background: piece ? undefined : HIGHLIGHT_LEGAL,
            border: piece ? "3px solid rgba(0,0,0,0.25)" : undefined,
            borderRadius: piece ? "50%" : undefined,
          }}
        />
      )}
      <Piece piece={piece} />
      {showFile && (
        <span
          className="absolute bottom-0.5 right-1 text-xs font-bold"
          style={{ color: isLight ? DARK_SQUARE : LIGHT_SQUARE }}
        >
          {label?.file}
        </span>
      )}
      {showRank && (
        <span
          className="absolute top-0.5 left-1 text-xs font-bold"
          style={{ color: isLight ? DARK_SQUARE : LIGHT_SQUARE }}
        >
          {label?.rank}
        </span>
      )}
    </div>
  );
}
