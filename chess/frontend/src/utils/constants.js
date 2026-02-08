export const PIECE_UNICODE = {
  K: "\u2654",
  Q: "\u2655",
  R: "\u2656",
  B: "\u2657",
  N: "\u2658",
  P: "\u2659",
  k: "\u265A",
  q: "\u265B",
  r: "\u265C",
  b: "\u265D",
  n: "\u265E",
  p: "\u265F",
};

export const LIGHT_SQUARE = "#f0d9b5";
export const DARK_SQUARE = "#b58863";
export const HIGHLIGHT_SELECTED = "rgba(255, 255, 0, 0.5)";
export const HIGHLIGHT_LEGAL = "radial-gradient(circle, rgba(0,0,0,0.25) 25%, transparent 25%)";
export const HIGHLIGHT_LAST_MOVE = "rgba(155, 199, 0, 0.41)";
export const HIGHLIGHT_CHECK = "radial-gradient(ellipse at center, rgba(255,0,0,0.6) 0%, rgba(255,0,0,0) 70%)";

export const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"];
export const RANKS = ["1", "2", "3", "4", "5", "6", "7", "8"];

export function squareToCoords(square) {
  const file = square.charCodeAt(0) - 97; // a=0, h=7
  const rank = parseInt(square[1]) - 1;   // 1=0, 8=7
  return { file, rank };
}

export function coordsToSquare(file, rank) {
  return FILES[file] + RANKS[rank];
}

export function parseFEN(fen) {
  const board = Array(8)
    .fill(null)
    .map(() => Array(8).fill(null));
  const [placement] = fen.split(" ");
  const rows = placement.split("/");

  for (let r = 0; r < 8; r++) {
    let col = 0;
    for (const ch of rows[r]) {
      if (ch >= "1" && ch <= "8") {
        col += parseInt(ch);
      } else {
        // rank 8 is row 0 in FEN, which is rank index 7
        board[7 - r][col] = ch;
        col++;
      }
    }
  }
  return board;
}
