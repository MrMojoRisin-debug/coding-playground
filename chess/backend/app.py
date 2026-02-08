import json
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from game_manager import GameManager

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

gm = GameManager()


@app.post("/api/create-room")
async def create_room():
    room = gm.create_room()
    return {"room_code": room.code, "color": "white"}


@app.post("/api/join-room")
async def join_room(payload: dict):
    code = payload.get("room_code", "").upper()
    room = gm.get_room(code)
    if not room:
        return {"error": "Room not found"}
    if room.black_ws is not None:
        return {"error": "Room is full"}
    return {"room_code": room.code, "color": "black"}


@app.websocket("/ws/{room_code}")
async def websocket_endpoint(websocket: WebSocket, room_code: str):
    await websocket.accept()
    room = gm.get_room(room_code)
    if not room:
        await websocket.send_json({"type": "error", "message": "Room not found"})
        await websocket.close()
        return

    # Assign color based on which slot is open
    if room.white_ws is None:
        color = "white"
        room.white_ws = websocket
    elif room.black_ws is None:
        color = "black"
        room.black_ws = websocket
    else:
        await websocket.send_json({"type": "error", "message": "Room is full"})
        await websocket.close()
        return

    # Send initial assignment and state
    await websocket.send_json({"type": "color_assigned", "color": color})
    await broadcast_state(room)

    try:
        while True:
            data = await websocket.receive_text()
            msg = json.loads(data)

            if msg["type"] == "move":
                # Verify it's this player's turn
                expected_color = "white" if room.board.turn else "black"
                if color != expected_color:
                    await websocket.send_json(
                        {"type": "error", "message": "Not your turn"}
                    )
                    continue

                if room.game_over:
                    await websocket.send_json(
                        {"type": "error", "message": "Game is over"}
                    )
                    continue

                uci = msg.get("uci", "")
                if not room.make_move(uci):
                    await websocket.send_json(
                        {"type": "error", "message": "Illegal move"}
                    )
                    continue

                await broadcast_state(room, last_move=uci)

            elif msg["type"] == "resign":
                if not room.game_over:
                    room.resign(color)
                    await broadcast_state(room)

    except WebSocketDisconnect:
        if color == "white":
            room.white_ws = None
        else:
            room.black_ws = None

        # Notify remaining player
        await broadcast_state(room)

        # Clean up empty rooms
        if room.white_ws is None and room.black_ws is None:
            gm.remove_room(room.code)


async def broadcast_state(room, last_move=None):
    state = room.get_state()
    if last_move:
        state["last_move"] = last_move
    for ws in [room.white_ws, room.black_ws]:
        if ws:
            try:
                await ws.send_json(state)
            except Exception:
                pass
