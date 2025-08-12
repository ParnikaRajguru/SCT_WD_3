const boardElement = document.getElementById("board");
const turnIndicator = document.getElementById("turnIndicator");
const playerXScoreEl = document.getElementById("playerXScore");
const playerOScoreEl = document.getElementById("playerOScore");
const drawsEl = document.getElementById("draws");
const modal = document.getElementById("difficultyModal");
const modeButtons = document.querySelectorAll(".mode-btn");
const difficultyOptions = document.getElementById("difficultyOptions");
const difficultyButtons = document.querySelectorAll(".difficulty-btn");

let board = Array(9).fill("");
let currentPlayer = "X";
let mode = "";
let difficulty = "";
let scores = { X: 0, O: 0, Draws: 0 };
let movesHistory = [];

function renderBoard() {
    boardElement.innerHTML = "";
    board.forEach((cell, idx) => {
        const cellEl = document.createElement("div");
        cellEl.classList.add("cell");
        cellEl.textContent = cell;
        cellEl.addEventListener("click", () => handleMove(idx));
        boardElement.appendChild(cellEl);
    });
}

function handleMove(index) {
    if (board[index] !== "") return;
    board[index] = currentPlayer;
    movesHistory.push(index);
    checkGameEnd();
    currentPlayer = currentPlayer === "X" ? "O" : "X";
    updateTurnIndicator();
    renderBoard();

    if (mode === "pvc" && currentPlayer === "O") {
        setTimeout(computerMove, 500);
    }
}

function computerMove() {
    let move;
    if (difficulty === "easy") {
        move = easyMove();
    } else if (difficulty === "medium") {
        move = mediumMove();
    } else {
        move = hardMove();
    }
    handleMove(move);
}

function easyMove() {
    const emptyCells = board.map((v, i) => v === "" ? i : null).filter(v => v !== null);
    return emptyCells[Math.floor(Math.random() * emptyCells.length)];
}

function mediumMove() {
    return Math.random() < 0.5 ? easyMove() : hardMove();
}

function hardMove() {
    return minimax(board, "O").index;
}

function minimax(newBoard, player) {
    const availSpots = newBoard.map((v, i) => v === "" ? i : null).filter(v => v !== null);
    if (checkWinner(newBoard, "X")) return { score: -10 };
    if (checkWinner(newBoard, "O")) return { score: 10 };
    if (availSpots.length === 0) return { score: 0 };

    const moves = [];
    for (let i of availSpots) {
        const move = { index: i };
        newBoard[i] = player;
        const result = minimax(newBoard, player === "O" ? "X" : "O");
        move.score = result.score;
        newBoard[i] = "";
        moves.push(move);
    }
    let bestMove;
    if (player === "O") {
        let bestScore = -Infinity;
        moves.forEach((m, i) => {
            if (m.score > bestScore) {
                bestScore = m.score;
                bestMove = i;
            }
        });
    } else {
        let bestScore = Infinity;
        moves.forEach((m, i) => {
            if (m.score < bestScore) {
                bestScore = m.score;
                bestMove = i;
            }
        });
    }
    return moves[bestMove];
}

function checkWinner(b, player) {
    const winCombos = [
        [0,1,2],[3,4,5],[6,7,8],
        [0,3,6],[1,4,7],[2,5,8],
        [0,4,8],[2,4,6]
    ];
    return winCombos.some(combo => combo.every(i => b[i] === player));
}

function checkGameEnd() {
    if (checkWinner(board, currentPlayer)) {
        scores[currentPlayer]++;
        resetBoard();
    } else if (board.every(cell => cell !== "")) {
        scores.Draws++;
        resetBoard();
    }
    updateScores();
}

function resetBoard() {
    board = Array(9).fill("");
    movesHistory = [];
    currentPlayer = "X";
    renderBoard();
    updateTurnIndicator();
}

function updateScores() {
    playerXScoreEl.textContent = `Player X: ${scores.X}`;
    playerOScoreEl.textContent = `Player O: ${scores.O}`;
    drawsEl.textContent = `Draws: ${scores.Draws}`;
}

function updateTurnIndicator() {
    turnIndicator.textContent = `Turn: Player ${currentPlayer}`;
}

document.getElementById("undo").addEventListener("click", () => {
    if (movesHistory.length > 0) {
        const lastMove = movesHistory.pop();
        board[lastMove] = "";
        currentPlayer = currentPlayer === "X" ? "O" : "X";
        renderBoard();
        updateTurnIndicator();
    }
});

document.getElementById("reset").addEventListener("click", () => {
    scores = { X: 0, O: 0, Draws: 0 };
    resetBoard();
    updateScores();
});

document.getElementById("changeMode").addEventListener("click", () => {
    modal.style.display = "flex";
});

modeButtons.forEach(btn => {
    btn.addEventListener("click", () => {
        mode = btn.dataset.mode;
        if (mode === "pvc") {
            difficultyOptions.style.display = "block";
        } else {
            modal.style.display = "none";
            resetBoard();
        }
    });
});

difficultyButtons.forEach(btn => {
    btn.addEventListener("click", () => {
        difficulty = btn.dataset.diff;
        modal.style.display = "none";
        resetBoard();
    });
});

modal.style.display = "flex";
renderBoard();
updateTurnIndicator();
