import { useState } from "react";

export default function Lobby({ onJoinGame }) {
  const [roomCode, setRoomCode] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleCreate() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/create-room", { method: "POST" });
      const data = await res.json();
      onJoinGame(data.room_code, data.color);
    } catch {
      setError("Failed to create room");
    }
    setLoading(false);
  }

  async function handleJoin() {
    if (!roomCode.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/join-room", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ room_code: roomCode.trim().toUpperCase() }),
      });
      const data = await res.json();
      if (data.error) {
        setError(data.error);
      } else {
        onJoinGame(data.room_code, data.color);
      }
    } catch {
      setError("Failed to join room");
    }
    setLoading(false);
  }

  return (
    <div className="flex flex-col items-center gap-8 p-8">
      <h1 className="text-5xl font-bold tracking-tight">Chess</h1>
      <p className="text-gray-400">Play with a friend in real-time</p>

      <button
        onClick={handleCreate}
        disabled={loading}
        className="w-64 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition disabled:opacity-50"
      >
        Create New Game
      </button>

      <div className="flex items-center gap-2 text-gray-500">
        <div className="w-16 h-px bg-gray-600" />
        <span>or</span>
        <div className="w-16 h-px bg-gray-600" />
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          value={roomCode}
          onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
          onKeyDown={(e) => e.key === "Enter" && handleJoin()}
          placeholder="Room Code"
          maxLength={6}
          className="w-40 px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-center text-lg font-mono tracking-widest uppercase focus:outline-none focus:border-blue-500"
        />
        <button
          onClick={handleJoin}
          disabled={loading || !roomCode.trim()}
          className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition disabled:opacity-50"
        >
          Join
        </button>
      </div>

      {error && <p className="text-red-400 text-sm">{error}</p>}
    </div>
  );
}
