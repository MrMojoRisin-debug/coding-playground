import { useState } from "react";
import Lobby from "./components/Lobby";
import Game from "./components/Game";

export default function App() {
  const [gameInfo, setGameInfo] = useState(null);

  function handleJoinGame(roomCode, color) {
    setGameInfo({ roomCode, color });
  }

  function handleLeave() {
    setGameInfo(null);
  }

  if (gameInfo) {
    return (
      <Game
        roomCode={gameInfo.roomCode}
        initialColor={gameInfo.color}
        onLeave={handleLeave}
      />
    );
  }

  return <Lobby onJoinGame={handleJoinGame} />;
}
