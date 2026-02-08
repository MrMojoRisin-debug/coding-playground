import { useState, useEffect, useRef, useCallback } from "react";

export default function useChessSocket(roomCode) {
  const [gameState, setGameState] = useState(null);
  const [connected, setConnected] = useState(false);
  const [playerColor, setPlayerColor] = useState(null);
  const [error, setError] = useState(null);
  const wsRef = useRef(null);

  useEffect(() => {
    if (!roomCode) return;

    const protocol = window.location.protocol === "https:" ? "wss" : "ws";
    const ws = new WebSocket(`${protocol}://${window.location.host}/ws/${roomCode}`);
    wsRef.current = ws;

    ws.onopen = () => setConnected(true);

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === "color_assigned") {
        setPlayerColor(data.color);
      } else if (data.type === "game_state") {
        setGameState(data);
      } else if (data.type === "error") {
        setError(data.message);
      }
    };

    ws.onclose = () => {
      setConnected(false);
    };

    ws.onerror = () => {
      setError("Connection error");
      setConnected(false);
    };

    return () => {
      ws.close();
      wsRef.current = null;
    };
  }, [roomCode]);

  const sendMove = useCallback((uci) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: "move", uci }));
    }
  }, []);

  const sendResign = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: "resign" }));
    }
  }, []);

  return { gameState, connected, playerColor, error, sendMove, sendResign };
}
