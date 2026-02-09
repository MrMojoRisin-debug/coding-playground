const board = document.getElementById('board');
const status = document.getElementById('status');
const restartBtn = document.getElementById('restart');
const pvpBtn = document.getElementById('pvp');
const pvcBtn = document.getElementById('pvc');
const xScoreEl = document.getElementById('x-score');
const oScoreEl = document.getElementById('o-score');
const drawScoreEl = document.getElementById('draw-score');
const cells = document.querySelectorAll('.cell');

const WINNING_COMBOS = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
];

let boardState = Array(9).fill('');
let currentPlayer = 'X';
let gameOver = false;
let vsComputer = false;
let scores = { X: 0, O: 0, draw: 0 };

function handleCellClick(e) {
    const index = e.target.dataset.index;
    if (boardState[index] || gameOver) return;

    makeMove(index, currentPlayer);

    if (!gameOver && vsComputer && currentPlayer === 'O') {
        setTimeout(computerMove, 300);
    }
}

function makeMove(index, player) {
    boardState[index] = player;
    const cell = cells[index];
    cell.textContent = player;
    cell.classList.add(player.toLowerCase());

    const winCombo = checkWin(player);
    if (winCombo) {
        gameOver = true;
        status.textContent = `Player ${player} wins!`;
        winCombo.forEach(i => cells[i].classList.add('win'));
        scores[player]++;
        updateScoreboard();
        return;
    }

    if (boardState.every(cell => cell)) {
        gameOver = true;
        status.textContent = "It's a draw!";
        scores.draw++;
        updateScoreboard();
        return;
    }

    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    status.textContent = `Player ${currentPlayer}'s turn`;
}

function checkWin(player) {
    for (const combo of WINNING_COMBOS) {
        if (combo.every(i => boardState[i] === player)) {
            return combo;
        }
    }
    return null;
}

function computerMove() {
    if (gameOver) return;

    // Try to win
    const winMove = findBestMove('O');
    if (winMove !== -1) { makeMove(winMove, 'O'); return; }

    // Block player from winning
    const blockMove = findBestMove('X');
    if (blockMove !== -1) { makeMove(blockMove, 'O'); return; }

    // Take center
    if (!boardState[4]) { makeMove(4, 'O'); return; }

    // Take a corner
    const corners = [0, 2, 6, 8].filter(i => !boardState[i]);
    if (corners.length) {
        makeMove(corners[Math.floor(Math.random() * corners.length)], 'O');
        return;
    }

    // Take any available
    const available = boardState.map((v, i) => v ? -1 : i).filter(i => i !== -1);
    if (available.length) {
        makeMove(available[Math.floor(Math.random() * available.length)], 'O');
    }
}

function findBestMove(player) {
    for (const combo of WINNING_COMBOS) {
        const values = combo.map(i => boardState[i]);
        const playerCount = values.filter(v => v === player).length;
        const emptyCount = values.filter(v => v === '').length;
        if (playerCount === 2 && emptyCount === 1) {
            return combo[values.indexOf('')];
        }
    }
    return -1;
}

function restart() {
    boardState = Array(9).fill('');
    currentPlayer = 'X';
    gameOver = false;
    status.textContent = "Player X's turn";
    cells.forEach(cell => {
        cell.textContent = '';
        cell.className = 'cell';
    });
}

function updateScoreboard() {
    xScoreEl.textContent = scores.X;
    oScoreEl.textContent = scores.O;
    drawScoreEl.textContent = scores.draw;
}

function setMode(computer) {
    vsComputer = computer;
    pvpBtn.classList.toggle('active', !computer);
    pvcBtn.classList.toggle('active', computer);
    restart();
}

const nightToggle = document.getElementById('night-toggle');

function toggleNightMode() {
    document.body.classList.toggle('dark');
    const isDark = document.body.classList.contains('dark');
    nightToggle.textContent = isDark ? '☀️' : '🌙';
    localStorage.setItem('nightMode', isDark);
}

// Restore saved preference
if (localStorage.getItem('nightMode') === 'true') {
    document.body.classList.add('dark');
    nightToggle.textContent = '☀️';
}

cells.forEach(cell => cell.addEventListener('click', handleCellClick));
restartBtn.addEventListener('click', restart);
pvpBtn.addEventListener('click', () => setMode(false));
pvcBtn.addEventListener('click', () => setMode(true));
nightToggle.addEventListener('click', toggleNightMode);
