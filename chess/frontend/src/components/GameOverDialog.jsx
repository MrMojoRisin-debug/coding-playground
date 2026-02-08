export default function GameOverDialog({ result, reason, playerColor, onNewGame }) {
  let title;
  if (result === "draw") {
    title = "Draw!";
  } else if (result === playerColor) {
    title = "You Win!";
  } else {
    title = "You Lose";
  }

  return (
    <div className="absolute inset-0 flex items-center justify-center bg-black/60 z-20">
      <div className="bg-gray-800 rounded-xl p-6 flex flex-col items-center gap-4 min-w-[250px]">
        <h2 className="text-2xl font-bold">{title}</h2>
        <p className="text-gray-400 capitalize">{reason}</p>
        <button
          onClick={onNewGame}
          className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition"
        >
          New Game
        </button>
      </div>
    </div>
  );
}
