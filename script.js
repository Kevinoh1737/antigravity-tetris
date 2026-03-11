const canvas = document.getElementById('game-board');
const ctx = canvas.getContext('2d');
const nextCanvas = document.getElementById('next-piece');
const nextCtx = nextCanvas.getContext('2d');

const COLS = 10;
const ROWS = 20;
const BLOCK_SIZE = 30;

// Scale canvas context
ctx.scale(BLOCK_SIZE, BLOCK_SIZE);
nextCtx.scale(BLOCK_SIZE, BLOCK_SIZE);

// Tetromino colors based on modern Tetris standards
const COLORS = [
    null,
    '#00ffff', // I - Cyan
    '#0000ff', // J - Blue
    '#ffa500', // L - Orange
    '#ffff00', // O - Yellow
    '#00ff00', // S - Green
    '#800080', // T - Purple
    '#ff0000'  // Z - Red
];

// Tetromino shapes
const SHAPES = [
    [],
    // I
    [
        [0, 0, 0, 0],
        [1, 1, 1, 1],
        [0, 0, 0, 0],
        [0, 0, 0, 0]
    ],
    // J
    [
        [2, 0, 0],
        [2, 2, 2],
        [0, 0, 0]
    ],
    // L
    [
        [0, 0, 3],
        [3, 3, 3],
        [0, 0, 0]
    ],
    // O
    [
        [4, 4],
        [4, 4]
    ],
    // S
    [
        [0, 5, 5],
        [5, 5, 0],
        [0, 0, 0]
    ],
    // T
    [
        [0, 6, 0],
        [6, 6, 6],
        [0, 0, 0]
    ],
    // Z
    [
        [7, 7, 0],
        [0, 7, 7],
        [0, 0, 0]
    ]
];

let board = [];
let score = 0;
let lines = 0;
let level = 1;
let dropCounter = 0;
let dropInterval = 1000;
let lastTime = 0;
let animationId = null;
let isGameOver = false;

// Piece object
const piece = {
    pos: { x: 0, y: 0 },
    matrix: null,
    nextMatrix: null
};

// Create empty board matrix
function createMatrix(w, h) {
    const matrix = [];
    while (h--) {
        matrix.push(new Array(w).fill(0));
    }
    return matrix;
}

// Generate random piece
function createPiece() {
    return SHAPES[Math.floor(Math.random() * 7) + 1];
}

// Draw a matrix on the given context
function drawMatrix(matrix, offset, context) {
    matrix.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) {
                context.fillStyle = COLORS[value];
                context.fillRect(x + offset.x, y + offset.y, 1, 1);
                
                // Add border/highlight for block effect
                context.fillStyle = 'rgba(255, 255, 255, 0.3)';
                context.fillRect(x + offset.x, y + offset.y, 1, 0.1);
                context.fillRect(x + offset.x, y + offset.y, 0.1, 1);
                context.fillStyle = 'rgba(0, 0, 0, 0.3)';
                context.fillRect(x + offset.x, y + offset.y + 0.9, 1, 0.1);
                context.fillRect(x + offset.x + 0.9, y + offset.y, 0.1, 1);
            }
        });
    });
}

function drawNext() {
    // Clear next canvas with background color
    nextCtx.fillStyle = '#222';
    nextCtx.fillRect(0, 0, nextCanvas.width / BLOCK_SIZE, nextCanvas.height / BLOCK_SIZE);
    
    if (piece.nextMatrix) {
        // Center the next piece in the 120x120 (4x4) next canvas
        const offset = {
            x: piece.nextMatrix[0].length === 4 ? 0 : 0.5,
            y: piece.nextMatrix.length === 2 ? 1 : 0.5
        };
        drawMatrix(piece.nextMatrix, offset, nextCtx);
    }
}

function draw() {
    // Clear main canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    drawMatrix(board, { x: 0, y: 0 }, ctx);
    drawMatrix(piece.matrix, piece.pos, ctx);
    drawNext();
}

function merge(board, piece) {
    piece.matrix.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) {
                board[y + piece.pos.y][x + piece.pos.x] = value;
            }
        });
    });
}

function collide(board, piece) {
    const [m, o] = [piece.matrix, piece.pos];
    for (let y = 0; y < m.length; ++y) {
        for (let x = 0; x < m[y].length; ++x) {
            if (m[y][x] !== 0 &&
               (board[y + o.y] && board[y + o.y][x + o.x]) !== 0) {
                return true;
            }
        }
    }
    return false;
}

function playerDrop() {
    piece.pos.y++;
    if (collide(board, piece)) {
        piece.pos.y--;
        merge(board, piece);
        resetPiece();
        arenaSweep();
        updateScore();
    }
    dropCounter = 0;
}

function playerHardDrop() {
    while (!collide(board, piece)) {
        piece.pos.y++;
    }
    piece.pos.y--;
    merge(board, piece);
    resetPiece();
    arenaSweep();
    updateScore();
    dropCounter = 0;
}

function playerMove(dir) {
    piece.pos.x += dir;
    if (collide(board, piece)) {
        piece.pos.x -= dir;
    }
}

function playerRotate(dir) {
    const pos = piece.pos.x;
    let offset = 1;
    rotate(piece.matrix, dir);
    while (collide(board, piece)) {
        piece.pos.x += offset;
        offset = -(offset + (offset > 0 ? 1 : -1));
        if (offset > piece.matrix[0].length) {
            rotate(piece.matrix, -dir); // Undo rotation if it can't be placed
            piece.pos.x = pos;
            return;
        }
    }
}

function rotate(matrix, dir) {
    for (let y = 0; y < matrix.length; ++y) {
        for (let x = 0; x < y; ++x) {
            [
                matrix[x][y],
                matrix[y][x],
            ] = [
                matrix[y][x],
                matrix[x][y],
            ];
        }
    }

    if (dir > 0) {
        matrix.forEach(row => row.reverse());
    } else {
        matrix.reverse();
    }
}

function resetPiece() {
    if (!piece.nextMatrix) {
        piece.nextMatrix = createPiece();
    }
    piece.matrix = piece.nextMatrix;
    piece.nextMatrix = createPiece();
    piece.pos.y = 0;
    // Center the piece horizontally
    piece.pos.x = Math.floor(COLS / 2) - Math.floor(piece.matrix[0].length / 2);

    // If instantly colliding on spawn, game over
    if (collide(board, piece)) {
        gameOver();
    }
}

function arenaSweep() {
    let rowCount = 0;
    outer: for (let y = ROWS - 1; y >= 0; --y) {
        for (let x = 0; x < COLS; ++x) {
            if (board[y][x] === 0) {
                continue outer;
            }
        }

        const row = board.splice(y, 1)[0].fill(0);
        board.unshift(row);
        ++y; // Check the new row at this index
        rowCount++;
    }

    if (rowCount > 0) {
        // Standard Tetris scoring
        const lineScores = [0, 100, 300, 500, 800];
        score += lineScores[rowCount] * level;
        lines += rowCount;
        level = Math.floor(lines / 10) + 1;
        // Speed up the game iteratively
        dropInterval = Math.max(100, 1000 - (level - 1) * 100);
    }
}

function updateScore() {
    document.getElementById('score').innerText = score;
    document.getElementById('lines').innerText = lines;
    document.getElementById('level').innerText = level;
}

function gameOver() {
    isGameOver = true;
    cancelAnimationFrame(animationId);
    document.getElementById('final-score').innerText = score;
    document.getElementById('game-over-screen').classList.remove('hidden');
}

function resetGame() {
    board = createMatrix(COLS, ROWS);
    score = 0;
    lines = 0;
    level = 1;
    dropInterval = 1000;
    isGameOver = false;
    piece.nextMatrix = null;
    
    document.getElementById('game-over-screen').classList.add('hidden');
    document.getElementById('start-screen').classList.add('hidden');
    
    updateScore();
    resetPiece();
    update();
}

function update(time = 0) {
    if (isGameOver) return;

    const deltaTime = time - lastTime;
    lastTime = time;

    dropCounter += deltaTime;
    if (dropCounter > dropInterval) {
        playerDrop();
    }

    draw();
    animationId = requestAnimationFrame(update);
}

// Key controls
document.addEventListener('keydown', event => {
    if (isGameOver) return;
    
    switch (event.keyCode) {
        case 37: // Left arrow
            playerMove(-1);
            break;
        case 39: // Right arrow
            playerMove(1);
            break;
        case 40: // Down arrow
            playerDrop();
            break;
        case 38: // Up arrow
            playerRotate(1);
            break;
        case 32: // Space
            playerHardDrop();
            break;
    }
});

// Avoid button focus retaining on click to prevent spacebar triggering click again
document.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('focus', function() {
        this.blur();
    });
});

document.getElementById('start-btn').addEventListener('click', resetGame);
document.getElementById('restart-btn').addEventListener('click', resetGame);

// Initial draw of the exact background state
board = createMatrix(COLS, ROWS);
drawMatrix(board, { x: 0, y: 0 }, ctx); // Initially empty canvas styling is there
