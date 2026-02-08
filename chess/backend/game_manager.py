import chess
import string
import random
from dataclasses import dataclass, field
from fastapi import WebSocket


@dataclass
class GameRoom:
    code: str
    board: chess.Board = field(default_factory=chess.Board)
    white_ws: WebSocket | None = None
    black_ws: WebSocket | None = None
    move_history: list[str] = field(default_factory=list)
    game_over: bool = False
    result: str | None = None  # "white", "black", "draw"
    result_reason: str | None = None

    def get_state(self) -> dict:
        return {
            "type": "game_state",
            "fen": self.board.fen(),
            "legal_moves": [m.uci() for m in self.board.legal_moves],
            "turn": "white" if self.board.turn == chess.WHITE else "black",
            "is_check": self.board.is_check(),
            "move_history": self.move_history,
            "game_over": self.game_over,
            "result": self.result,
            "result_reason": self.result_reason,
            "white_connected": self.white_ws is not None,
            "black_connected": self.black_ws is not None,
        }

    def make_move(self, uci_str: str) -> bool:
        try:
            move = chess.Move.from_uci(uci_str)
        except ValueError:
            return False

        if move not in self.board.legal_moves:
            return False

        san = self.board.san(move)
        self.board.push(move)
        self.move_history.append(san)

        if self.board.is_checkmate():
            self.game_over = True
            self.result = "black" if self.board.turn == chess.WHITE else "white"
            self.result_reason = "checkmate"
        elif self.board.is_stalemate():
            self.game_over = True
            self.result = "draw"
            self.result_reason = "stalemate"
        elif self.board.is_insufficient_material():
            self.game_over = True
            self.result = "draw"
            self.result_reason = "insufficient material"
        elif self.board.is_fifty_moves():
            self.game_over = True
            self.result = "draw"
            self.result_reason = "fifty-move rule"
        elif self.board.is_repetition(3):
            self.game_over = True
            self.result = "draw"
            self.result_reason = "threefold repetition"

        return True

    def resign(self, color: str):
        self.game_over = True
        self.result = "black" if color == "white" else "white"
        self.result_reason = "resignation"


class GameManager:
    def __init__(self):
        self.rooms: dict[str, GameRoom] = {}

    def _generate_code(self) -> str:
        while True:
            code = "".join(random.choices(string.ascii_uppercase + string.digits, k=6))
            if code not in self.rooms:
                return code

    def create_room(self) -> GameRoom:
        code = self._generate_code()
        room = GameRoom(code=code)
        self.rooms[code] = room
        return room

    def get_room(self, code: str) -> GameRoom | None:
        return self.rooms.get(code.upper())

    def remove_room(self, code: str):
        self.rooms.pop(code, None)
