export default function MoveHistory({ moves }) {
  const pairs = [];
  for (let i = 0; i < moves.length; i += 2) {
    pairs.push({
      num: Math.floor(i / 2) + 1,
      white: moves[i],
      black: moves[i + 1] || "",
    });
  }

  return (
    <div className="w-48 max-h-[480px] overflow-y-auto bg-gray-800/80 rounded-lg p-3">
      <h3 className="text-sm font-semibold text-gray-400 mb-2">Moves</h3>
      {pairs.length === 0 ? (
        <p className="text-xs text-gray-500">No moves yet</p>
      ) : (
        <div className="text-sm font-mono space-y-0.5">
          {pairs.map((p) => (
            <div key={p.num} className="flex gap-2">
              <span className="text-gray-500 w-6 text-right">{p.num}.</span>
              <span className="w-14">{p.white}</span>
              <span className="w-14 text-gray-300">{p.black}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
