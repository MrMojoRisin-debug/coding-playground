import { PIECE_UNICODE } from "../utils/constants";

const PROMOTION_PIECES = [
  { key: "q", label: "Queen" },
  { key: "r", label: "Rook" },
  { key: "b", label: "Bishop" },
  { key: "n", label: "Knight" },
];

export default function PromotionDialog({ color, onSelect, onCancel }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-black/60 z-10">
      <div className="bg-gray-800 rounded-xl p-4 flex flex-col items-center gap-3">
        <p className="text-sm font-semibold text-gray-300">Promote to:</p>
        <div className="flex gap-2">
          {PROMOTION_PIECES.map(({ key, label }) => {
            const pieceChar = color === "white" ? key.toUpperCase() : key;
            return (
              <button
                key={key}
                onClick={() => onSelect(key)}
                title={label}
                className="w-16 h-16 flex items-center justify-center bg-gray-700 hover:bg-gray-600 rounded-lg text-4xl transition"
              >
                {PIECE_UNICODE[pieceChar]}
              </button>
            );
          })}
        </div>
        <button
          onClick={onCancel}
          className="text-sm text-gray-400 hover:text-white transition"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
