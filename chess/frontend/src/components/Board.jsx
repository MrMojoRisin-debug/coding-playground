import { useState } from "react";
import Square from "./Square";
import PromotionDialog from "./PromotionDialog";
import {
  parseFEN,
  squareToCoords,
  coordsToSquare,
  FILES,
  RANKS,
} from "../utils/constants";

export default function Board({
  fen,
  legalMoves,
  playerColor,
  turn,
  isCheck,
  lastMove,
  onMove,
  gameOver,
}) {
  const [selectedSquare, setSelectedSquare] = useState(null);
  const [promotionInfo, setPromotionInfo] = useState(null);

  const board = parseFEN(fen || "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1");
  const isFlipped = playerColor === "black";
  const isMyTurn = turn === playerColor;

  // Parse last move into from/to squares
  const lastMoveSquares = lastMove
    ? [lastMove.slice(0, 2), lastMove.slice(2, 4)]
    : [];

  // Find the king square if in check
  let checkSquare = null;
  if (isCheck) {
    const kingChar = turn === "white" ? "K" : "k";
    for (let rank = 0; rank < 8; rank++) {
      for (let file = 0; file < 8; file++) {
        if (board[rank][file] === kingChar) {
          checkSquare = coordsToSquare(file, rank);
        }
      }
    }
  }

  // Get legal destinations from selected square
  const legalDestinations = selectedSquare
    ? legalMoves
        .filter((m) => m.startsWith(selectedSquare))
        .map((m) => m.slice(2, 4))
    : [];

  function handleSquareClick(file, rank) {
    if (gameOver || !isMyTurn) return;

    const square = coordsToSquare(file, rank);
    const piece = board[rank][file];

    if (selectedSquare) {
      // Clicking a destination square
      if (legalDestinations.includes(square)) {
        // Check for promotion: multiple legal moves from same src to same dest
        const matchingMoves = legalMoves.filter(
          (m) => m.startsWith(selectedSquare) && m.slice(2, 4) === square
        );
        if (matchingMoves.length > 1 && matchingMoves[0].length === 5) {
          // Promotion - show dialog
          setPromotionInfo({ from: selectedSquare, to: square });
          setSelectedSquare(null);
          return;
        }
        onMove(matchingMoves[0]);
        setSelectedSquare(null);
        return;
      }
      // Clicking own piece - reselect
      if (piece && isOwnPiece(piece, playerColor)) {
        setSelectedSquare(square);
        return;
      }
      // Clicking elsewhere - deselect
      setSelectedSquare(null);
      return;
    }

    // Select own piece
    if (piece && isOwnPiece(piece, playerColor)) {
      setSelectedSquare(square);
    }
  }

  function handlePromotion(promotionPiece) {
    if (promotionInfo) {
      onMove(promotionInfo.from + promotionInfo.to + promotionPiece);
      setPromotionInfo(null);
    }
  }

  // Render the 8x8 grid
  const rows = [];
  for (let displayRow = 0; displayRow < 8; displayRow++) {
    const rank = isFlipped ? displayRow : 7 - displayRow;
    const cols = [];
    for (let displayCol = 0; displayCol < 8; displayCol++) {
      const file = isFlipped ? 7 - displayCol : displayCol;
      const square = coordsToSquare(file, rank);
      const piece = board[rank][file];
      const isLight = (file + rank) % 2 !== 0;

      cols.push(
        <Square
          key={square}
          piece={piece}
          isLight={isLight}
          isSelected={selectedSquare === square}
          isLegalTarget={legalDestinations.includes(square)}
          isLastMove={lastMoveSquares.includes(square)}
          isCheck={checkSquare === square}
          onClick={() => handleSquareClick(file, rank)}
          showFile={displayRow === 7}
          showRank={displayCol === 0}
          label={{ file: FILES[file], rank: RANKS[rank] }}
        />
      );
    }
    rows.push(
      <div key={rank} className="flex">
        {cols}
      </div>
    );
  }

  return (
    <div className="relative">
      <div className="grid grid-cols-8 border-2 border-gray-700 w-[400px] h-[400px] sm:w-[480px] sm:h-[480px]">
        {rows.flat()}
      </div>
      {promotionInfo && (
        <PromotionDialog
          color={playerColor}
          onSelect={handlePromotion}
          onCancel={() => setPromotionInfo(null)}
        />
      )}
    </div>
  );
}

function isOwnPiece(piece, color) {
  if (color === "white") return piece === piece.toUpperCase();
  return piece === piece.toLowerCase();
}
