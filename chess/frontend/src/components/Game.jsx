import { useState } from "react";
import Board from "./Board";
import MoveHistory from "./MoveHistory";
import GameOverDialog from "./GameOverDialog";
import useChessSocket from "../hooks/useChessSocket";

export default function Game({ roomCode, initialColor, onLeave }) {
  const { gameState, connected, playerColor, error, sendMove, sendResign } =
    useChessSocket(roomCode);
  const [copied, setCopied] = useState(false);

  const color = playerColor || initialColor;
  const bothConnected =
    gameState?.white_connected && gameState?.black_connected;

  function copyRoomCode() {
    navigator.clipboard.writeText(roomCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleResign() {
    if (gameState && !gameState.game_over && confirm("Are you sure you want to resign?")) {
      sendResign();
    }
  }

  return (
    <div className="flex flex-col items-center gap-4 p-4">
      {/* Header */}
      <div className="flex items-center gap-4">
        <h2 className="text-xl font-bold">Chess</h2>
        <button
          onClick={copyRoomCode}
          className="px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded text-sm font-mono transition"
        >
          {copied ? "Copied!" : `Room: ${roomCode}`}
        </button>
        <span
          className={`w-2 h-2 rounded-full ${connected ? "bg-green-500" : "bg-red-500"}`}
        />
      </div>

      {/* Waiting for opponent */}
      {!bothConnected && !gameState?.game_over && (
        <p className="text-yellow-400 text-sm animate-pulse">
          Waiting for opponent to join...
        </p>
      )}

      {/* Status bar */}
      {gameState && (
        <div className="text-sm text-gray-300">
          You are{" "}
          <span className="font-bold capitalize">{color}</span>
          {" | "}
          {gameState.game_over ? (
            <span className="text-red-400">Game Over</span>
          ) : gameState.turn === color ? (
            <span className="text-green-400">Your turn</span>
          ) : (
            <span className="text-gray-500">Opponent's turn</span>
          )}
          {gameState.is_check && !gameState.game_over && (
            <span className="text-red-400 ml-2">Check!</span>
          )}
        </div>
      )}

      {/* Board + Move History */}
      <div className="flex gap-4 items-start">
        <div className="relative">
          <Board
            fen={gameState?.fen}
            legalMoves={gameState?.legal_moves || []}
            playerColor={color}
            turn={gameState?.turn || "white"}
            isCheck={gameState?.is_check || false}
            lastMove={gameState?.last_move}
            onMove={sendMove}
            gameOver={gameState?.game_over || false}
          />
          {gameState?.game_over && (
            <GameOverDialog
              result={gameState.result}
              reason={gameState.result_reason}
              playerColor={color}
              onNewGame={onLeave}
            />
          )}
        </div>
        <MoveHistory moves={gameState?.move_history || []} />
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        {gameState && !gameState.game_over && (
          <button
            onClick={handleResign}
            className="px-4 py-2 bg-red-700 hover:bg-red-600 text-white text-sm rounded-lg transition"
          >
            Resign
          </button>
        )}
        <button
          onClick={onLeave}
          className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white text-sm rounded-lg transition"
        >
          Leave
        </button>
      </div>

      {error && <p className="text-red-400 text-xs">{error}</p>}
    </div>
  );
}
