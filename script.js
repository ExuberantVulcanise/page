const tttBoard = document.getElementById('ttt-board');
const tttStatus = document.getElementById('ttt-status');
const tttResetBtn = document.getElementById('ttt-reset');
const tttSizeSelect = document.getElementById('ttt-size');
const tttAiSkillSelect = document.getElementById('ttt-ai-skill');
const modeButtons = document.querySelectorAll('.mode-btn');

let boardSize = Number(tttSizeSelect.value);
let board = [];
let currentPlayer = 'X';
let isGameActive = true;
let gameMode = 'pvp';
let tttAiSkill = tttAiSkillSelect.value;

function getBoardCellCount() {
  return boardSize * boardSize;
}

function createTTTBoard() {
  board = Array(getBoardCellCount()).fill('');
  currentPlayer = 'X';
  isGameActive = true;
  tttBoard.style.setProperty('--board-size', String(boardSize));
  tttBoard.innerHTML = '';

  for (let index = 0; index < getBoardCellCount(); index += 1) {
    const cell = document.createElement('button');
    cell.type = 'button';
    cell.className = 'ttt-cell';
    cell.setAttribute('data-index', String(index));
    cell.setAttribute('aria-label', `Cell ${index + 1}`);
    cell.addEventListener('click', handleTTTCellClick);
    tttBoard.appendChild(cell);
  }

  if (gameMode === 'ai') {
    tttStatus.textContent = 'You are X. Make the first move.';
  } else {
    tttStatus.textContent = "Player X's turn";
  }
}

function updateTTTStatus(message) {
  tttStatus.textContent = message;
}

function getTTTWinningLines() {
  const lines = [];

  for (let row = 0; row < boardSize; row += 1) {
    const line = [];
    for (let col = 0; col < boardSize; col += 1) {
      line.push(row * boardSize + col);
    }
    lines.push(line);
  }

  for (let col = 0; col < boardSize; col += 1) {
    const line = [];
    for (let row = 0; row < boardSize; row += 1) {
      line.push(row * boardSize + col);
    }
    lines.push(line);
  }

  const mainDiagonal = [];
  const antiDiagonal = [];
  for (let i = 0; i < boardSize; i += 1) {
    mainDiagonal.push(i * boardSize + i);
    antiDiagonal.push(i * boardSize + (boardSize - 1 - i));
  }
  lines.push(mainDiagonal, antiDiagonal);
  return lines;
}

function checkTTTWinner() {
  for (const line of getTTTWinningLines()) {
    const firstValue = board[line[0]];
    if (!firstValue) {
      continue;
    }
    if (line.every(index => board[index] === firstValue)) {
      return firstValue;
    }
  }
  return null;
}

function isTTTBoardFull() {
  return board.every(cell => cell !== '');
}

function finishTTTTurn() {
  const winner = checkTTTWinner();
  if (winner) {
    updateTTTStatus(`Player ${winner} wins!`);
    isGameActive = false;
    return true;
  }

  if (isTTTBoardFull()) {
    updateTTTStatus("It's a draw!");
    isGameActive = false;
    return true;
  }

  currentPlayer = currentPlayer === 'X' ? 'O' : 'X';

  if (gameMode === 'ai' && currentPlayer === 'O') {
    updateTTTStatus('AI is thinking...');
    window.setTimeout(makeTTTAIMove, 450);
  } else if (gameMode === 'ai') {
    updateTTTStatus('Your turn. Pick a square.');
  } else {
    updateTTTStatus(`Player ${currentPlayer}'s turn`);
  }

  return false;
}

function handleTTTCellClick(event) {
  const cell = event.target.closest('.ttt-cell');
  if (!cell || !isGameActive) {
    return;
  }

  const index = Number(cell.getAttribute('data-index'));
  if (board[index] || (gameMode === 'ai' && currentPlayer === 'O')) {
    return;
  }

  board[index] = currentPlayer;
  cell.textContent = currentPlayer;

  if (finishTTTTurn()) {
    return;
  }
}

function getAvailableTTTMoves() {
  return board
    .map((value, index) => (value === '' ? index : null))
    .filter(index => index !== null);
}

function scoreTTTBoardForAI(candidateBoard, player) {
  const opponent = player === 'O' ? 'X' : 'O';
  let score = 0;

  for (const line of getTTTWinningLines()) {
    const values = line.map(index => candidateBoard[index]);
    const playerCount = values.filter(value => value === player).length;
    const opponentCount = values.filter(value => value === opponent).length;
    const emptyCount = values.filter(value => value === '').length;

    if (playerCount > 0 && opponentCount === 0 && emptyCount === boardSize - playerCount) {
      score += playerCount * (playerCount === boardSize ? 300 : 20);
    }
    if (opponentCount > 0 && playerCount === 0 && emptyCount === boardSize - opponentCount) {
      score -= opponentCount * (opponentCount === boardSize ? 300 : 18);
    }
  }

  return score;
}

function getTTTAIMove() {
  const availableMoves = getAvailableTTTMoves();

  if (tttAiSkill === 'easy') {
    return availableMoves[Math.floor(Math.random() * availableMoves.length)];
  }

  if (tttAiSkill === 'medium') {
    for (const move of availableMoves) {
      board[move] = 'O';
      if (checkTTTWinner() === 'O') {
        board[move] = '';
        return move;
      }
      board[move] = '';
    }

    for (const move of availableMoves) {
      board[move] = 'X';
      if (checkTTTWinner() === 'X') {
        board[move] = '';
        return move;
      }
      board[move] = '';
    }

    const center = Math.floor(boardSize / 2) * boardSize + Math.floor(boardSize / 2);
    if (board[center] === '') {
      return center;
    }

    const corners = [0, boardSize - 1, boardSize * (boardSize - 1), boardSize * boardSize - 1];
    const cornerMove = corners.find(index => board[index] === '');
    if (cornerMove !== undefined) {
      return cornerMove;
    }

    return availableMoves[Math.floor(Math.random() * availableMoves.length)];
  }

  let bestMove = availableMoves[0];
  let bestScore = -Infinity;

  for (const move of availableMoves) {
    board[move] = 'O';
    const score = scoreTTTBoardForAI(board, 'O');
    if (score > bestScore) {
      bestScore = score;
      bestMove = move;
    }
    board[move] = '';
  }

  return bestMove;
}

function makeTTTAIMove() {
  if (!isGameActive || currentPlayer !== 'O') {
    return;
  }

  const move = getTTTAIMove();
  if (move === undefined) {
    return;
  }

  board[move] = 'O';
  const cell = tttBoard.querySelector(`[data-index="${move}"]`);
  if (cell) {
    cell.textContent = 'O';
  }

  finishTTTTurn();
}

function resetTicTacToe() {
  createTTTBoard();
}

function setTTTGameMode(mode) {
  gameMode = mode;
  modeButtons.forEach(button => {
    const matches = button.dataset.mode === mode;
    button.classList.toggle('active', matches);
  });
  resetTicTacToe();
}

modeButtons.forEach(button => {
  button.addEventListener('click', () => setTTTGameMode(button.dataset.mode));
});

tttSizeSelect.addEventListener('change', (event) => {
  boardSize = Number(event.target.value);
  resetTicTacToe();
});

tttAiSkillSelect.addEventListener('change', (event) => {
  tttAiSkill = event.target.value;
  if (gameMode === 'ai') {
    resetTicTacToe();
  }
});

tttResetBtn.addEventListener('click', resetTicTacToe);

createTTTBoard();

const chessBoardEl = document.getElementById('chess-board');
const chessStatus = document.getElementById('chess-status');
const chessResetBtn = document.getElementById('chess-reset');
const chessModeButtons = document.querySelectorAll('.chess-mode-btn');
const chessAiSkillSelect = document.getElementById('chess-ai-skill');

const chessPieceSymbols = {
  wP: '♙', wR: '♖', wN: '♘', wB: '♗', wQ: '♕', wK: '♔',
  bP: '♟', bR: '♜', bN: '♞', bB: '♝', bQ: '♛', bK: '♚'
};
let chessBoard = [];
let chessSelectedSquare = null;
let chessCurrentTurn = 'white';
let chessMode = 'pvp';
let chessAiSkill = chessAiSkillSelect.value;
let chessGameOver = false;

function createInitialChessBoard() {
  return [
    ['bR', 'bN', 'bB', 'bQ', 'bK', 'bB', 'bN', 'bR'],
    ['bP', 'bP', 'bP', 'bP', 'bP', 'bP', 'bP', 'bP'],
    Array(8).fill(''),
    Array(8).fill(''),
    Array(8).fill(''),
    Array(8).fill(''),
    ['wP', 'wP', 'wP', 'wP', 'wP', 'wP', 'wP', 'wP'],
    ['wR', 'wN', 'wB', 'wQ', 'wK', 'wB', 'wN', 'wR']
  ];
}

function cloneChessBoard(board) {
  return board.map(row => row.slice());
}

function inBounds(row, col) {
  return row >= 0 && row < 8 && col >= 0 && col < 8;
}

function getPieceColor(piece) {
  return piece ? piece[0] === 'w' ? 'white' : 'black' : null;
}

function getPlayerLabel(color) {
  return color === 'white' ? 'White' : 'Black';
}

function updateChessStatus(message) {
  chessStatus.textContent = message;
}

function getChessKingPosition(board, color) {
  const kingCode = color === 'white' ? 'wK' : 'bK';
  for (let row = 0; row < 8; row += 1) {
    for (let col = 0; col < 8; col += 1) {
      if (board[row][col] === kingCode) {
        return { row, col };
      }
    }
  }
  return null;
}

function isSquareAttacked(board, row, col, attackerColor) {
  for (let r = 0; r < 8; r += 1) {
    for (let c = 0; c < 8; c += 1) {
      const piece = board[r][c];
      if (!piece || getPieceColor(piece) !== attackerColor) {
        continue;
      }

      const candidateMoves = generatePseudoMovesForPiece(board, r, c, piece);
      if (candidateMoves.some(move => move.row === row && move.col === col)) {
        return true;
      }
    }
  }
  return false;
}

function isKingInCheck(board, color) {
  const kingPos = getChessKingPosition(board, color);
  if (!kingPos) {
    return false;
  }
  const enemyColor = color === 'white' ? 'black' : 'white';
  return isSquareAttacked(board, kingPos.row, kingPos.col, enemyColor);
}

function generatePseudoMovesForPiece(board, row, col, piece) {
  const color = getPieceColor(piece);
  const moves = [];
  const direction = color === 'white' ? -1 : 1;
  const type = piece[1];

  if (type === 'P') {
    const forwardRow = row + direction;
    if (inBounds(forwardRow, col) && !board[forwardRow][col]) {
      moves.push({ row: forwardRow, col });
      const startRow = color === 'white' ? 6 : 1;
      const twoStepRow = row + 2 * direction;
      if (row === startRow && !board[twoStepRow][col]) {
        moves.push({ row: twoStepRow, col });
      }
    }

    for (const deltaCol of [-1, 1]) {
      const targetRow = row + direction;
      const targetCol = col + deltaCol;
      if (!inBounds(targetRow, targetCol)) {
        continue;
      }
      const targetPiece = board[targetRow][targetCol];
      if (targetPiece && getPieceColor(targetPiece) !== color) {
        moves.push({ row: targetRow, col: targetCol });
      }
    }
    return moves;
  }

  if (type === 'R' || type === 'B' || type === 'Q') {
    const directions = [];
    if (type === 'R' || type === 'Q') {
      directions.push([1, 0], [-1, 0], [0, 1], [0, -1]);
    }
    if (type === 'B' || type === 'Q') {
      directions.push([1, 1], [1, -1], [-1, 1], [-1, -1]);
    }

    for (const [dr, dc] of directions) {
      let nextRow = row + dr;
      let nextCol = col + dc;
      while (inBounds(nextRow, nextCol)) {
        const targetPiece = board[nextRow][nextCol];
        if (!targetPiece) {
          moves.push({ row: nextRow, col: nextCol });
        } else {
          if (getPieceColor(targetPiece) !== color) {
            moves.push({ row: nextRow, col: nextCol });
          }
          break;
        }
        nextRow += dr;
        nextCol += dc;
      }
    }
    return moves;
  }

  if (type === 'N') {
    const offsets = [
      [-2, -1], [-2, 1], [-1, -2], [-1, 2],
      [1, -2], [1, 2], [2, -1], [2, 1]
    ];
    for (const [dr, dc] of offsets) {
      const nextRow = row + dr;
      const nextCol = col + dc;
      if (!inBounds(nextRow, nextCol)) {
        continue;
      }
      const targetPiece = board[nextRow][nextCol];
      if (!targetPiece || getPieceColor(targetPiece) !== color) {
        moves.push({ row: nextRow, col: nextCol });
      }
    }
    return moves;
  }

  if (type === 'K') {
    for (let dr = -1; dr <= 1; dr += 1) {
      for (let dc = -1; dc <= 1; dc += 1) {
        if (dr === 0 && dc === 0) {
          continue;
        }
        const nextRow = row + dr;
        const nextCol = col + dc;
        if (!inBounds(nextRow, nextCol)) {
          continue;
        }
        const targetPiece = board[nextRow][nextCol];
        if (!targetPiece || getPieceColor(targetPiece) !== color) {
          moves.push({ row: nextRow, col: nextCol });
        }
      }
    }
  }

  return moves;
}

function getLegalMovesForColor(board, color) {
  const moves = [];

  for (let row = 0; row < 8; row += 1) {
    for (let col = 0; col < 8; col += 1) {
      const piece = board[row][col];
      if (!piece || getPieceColor(piece) !== color) {
        continue;
      }

      const currentMoves = generatePseudoMovesForPiece(board, row, col, piece);
      for (const move of currentMoves) {
        const nextBoard = cloneChessBoard(board);
        nextBoard[move.row][move.col] = piece;
        nextBoard[row][col] = '';
        if (!isKingInCheck(nextBoard, color)) {
          moves.push({ from: { row, col }, to: move });
        }
      }
    }
  }

  return moves;
}

function applyChessMove(boardState, move) {
  const { from, to } = move;
  const piece = boardState[from.row][from.col];
  const nextBoard = cloneChessBoard(boardState);
  nextBoard[to.row][to.col] = piece;
  nextBoard[from.row][from.col] = '';

  if (piece[1] === 'P' && (to.row === 0 || to.row === 7)) {
    nextBoard[to.row][to.col] = piece[0] === 'w' ? 'wQ' : 'bQ';
  }

  return nextBoard;
}

function renderChessBoard() {
  chessBoardEl.innerHTML = '';
  const validMoves = chessSelectedSquare
    ? getLegalMovesForColor(chessBoard, chessCurrentTurn).filter(
        move => move.from.row === chessSelectedSquare.row && move.from.col === chessSelectedSquare.col
      )
    : [];

  for (let row = 0; row < 8; row += 1) {
    for (let col = 0; col < 8; col += 1) {
      const button = document.createElement('button');
      const piece = chessBoard[row][col];
      button.type = 'button';
      button.className = `chess-cell ${(row + col) % 2 === 0 ? 'light' : 'dark'}`;
      button.textContent = piece ? chessPieceSymbols[piece] : '';

      if (chessSelectedSquare && chessSelectedSquare.row === row && chessSelectedSquare.col === col) {
        button.classList.add('selected');
      }

      const isValidMove = validMoves.some(move => move.to.row === row && move.to.col === col);
      if (isValidMove) {
        button.classList.add('valid-move');
      }

      button.addEventListener('click', () => handleChessCellClick(row, col));
      chessBoardEl.appendChild(button);
    }
  }
}

function handleChessCellClick(row, col) {
  if (chessGameOver) {
    return;
  }

  const piece = chessBoard[row][col];
  if (chessSelectedSquare) {
    const validMoves = getLegalMovesForColor(chessBoard, chessCurrentTurn).filter(
      move => move.from.row === chessSelectedSquare.row && move.from.col === chessSelectedSquare.col
    );
    const matchingMove = validMoves.find(move => move.to.row === row && move.to.col === col);

    if (matchingMove) {
      chessBoard = applyChessMove(chessBoard, matchingMove);
      chessSelectedSquare = null;
      chessCurrentTurn = chessCurrentTurn === 'white' ? 'black' : 'white';
      const legalMovesForCurrent = getLegalMovesForColor(chessBoard, chessCurrentTurn);
      if (!legalMovesForCurrent.length) {
        chessGameOver = true;
        const inCheck = isKingInCheck(chessBoard, chessCurrentTurn);
        updateChessStatus(inCheck ? `${getPlayerLabel(chessCurrentTurn)} is checkmated.` : 'Stalemate.');
        renderChessBoard();
        return;
      }

      if (chessMode === 'ai' && chessCurrentTurn === 'black') {
        updateChessStatus('AI is thinking...');
        renderChessBoard();
        setTimeout(makeChessAIMove, 500);
        return;
      }

      updateChessStatus(`${getPlayerLabel(chessCurrentTurn)} to move`);
      renderChessBoard();
      return;
    }

    if (piece && getPieceColor(piece) === chessCurrentTurn) {
      chessSelectedSquare = { row, col };
      renderChessBoard();
      return;
    }

    chessSelectedSquare = null;
    renderChessBoard();
    return;
  }

  if (piece && getPieceColor(piece) === chessCurrentTurn) {
    chessSelectedSquare = { row, col };
    renderChessBoard();
  }
}

function evaluateChessBoard(boardState) {
  const pieceValues = {
    P: 100, N: 320, B: 330, R: 500, Q: 900, K: 20000
  };

  let score = 0;
  for (let row = 0; row < 8; row += 1) {
    for (let col = 0; col < 8; col += 1) {
      const piece = boardState[row][col];
      if (!piece) {
        continue;
      }
      const value = pieceValues[piece[1]];
      const base = piece[0] === 'w' ? value : -value;
      const centerBias = (3 - Math.abs(3.5 - row)) + (3 - Math.abs(3.5 - col));
      score += base + (piece[0] === 'w' ? centerBias * 2 : -centerBias * 2);
    }
  }
  return score;
}

function getChessAIMove() {
  const legalMoves = getLegalMovesForColor(chessBoard, 'black');
  if (!legalMoves.length) {
    return null;
  }

  if (chessAiSkill === 'easy') {
    return legalMoves[Math.floor(Math.random() * legalMoves.length)];
  }

  let bestMove = legalMoves[0];
  let bestScore = -Infinity;

  for (const move of legalMoves) {
    const nextBoard = applyChessMove(chessBoard, move);
    const moveScore = evaluateChessBoard(nextBoard);
    const isCapture = chessBoard[move.to.row][move.to.col] !== '';
    const centerBonus = (move.to.row === 3 || move.to.row === 4) && (move.to.col === 3 || move.to.col === 4) ? 30 : 0;
    let score = moveScore + (isCapture ? 60 : 0) + centerBonus;

    if (chessAiSkill === 'hard') {
      const blackMoves = getLegalMovesForColor(nextBoard, 'black');
      const whiteMoves = getLegalMovesForColor(nextBoard, 'white');
      score += blackMoves.length * 2 - whiteMoves.length * 3;
      if (isKingInCheck(nextBoard, 'white')) {
        score += 120;
      }
    }

    if (score > bestScore) {
      bestScore = score;
      bestMove = move;
    }
  }

  return bestMove;
}

function makeChessAIMove() {
  if (chessMode !== 'ai' || chessCurrentTurn !== 'black' || chessGameOver) {
    return;
  }

  const move = getChessAIMove();
  if (!move) {
    chessGameOver = true;
    updateChessStatus('No legal moves left.');
    renderChessBoard();
    return;
  }

  chessBoard = applyChessMove(chessBoard, move);
  chessCurrentTurn = 'white';
  const legalMoves = getLegalMovesForColor(chessBoard, 'white');
  if (!legalMoves.length) {
    chessGameOver = true;
    updateChessStatus(isKingInCheck(chessBoard, 'white') ? 'White is checkmated.' : 'Stalemate.');
    renderChessBoard();
    return;
  }

  updateChessStatus('White to move');
  renderChessBoard();
}

function resetChess() {
  chessBoard = createInitialChessBoard();
  chessSelectedSquare = null;
  chessCurrentTurn = 'white';
  chessGameOver = false;
  updateChessStatus('White to move');
  renderChessBoard();
}

function setChessMode(mode) {
  chessMode = mode;
  chessModeButtons.forEach(button => {
    button.classList.toggle('active', button.dataset.mode === mode);
  });
  resetChess();
}

chessModeButtons.forEach(button => {
  button.addEventListener('click', () => setChessMode(button.dataset.mode));
});

chessAiSkillSelect.addEventListener('change', (event) => {
  chessAiSkill = event.target.value;
  if (chessMode === 'ai') {
    resetChess();
  }
});

chessResetBtn.addEventListener('click', resetChess);
resetChess();

const clickerTotalEl = document.getElementById('clicker-total');
const clickerClickPowerEl = document.getElementById('clicker-click-power');
const clickerAutoRateEl = document.getElementById('clicker-auto-rate');
const clickerMultiplierEl = document.getElementById('clicker-multiplier');
const clickerPrestigeCountEl = document.getElementById('clicker-prestige-count');
const clickerMainBtn = document.getElementById('clicker-main');
const clickerPrestigeBtn = document.getElementById('clicker-prestige');
const clickerUpgradesEl = document.getElementById('clicker-upgrades');
const clickerAchievementsEl = document.getElementById('clicker-achievements');
const prestigeModal = document.getElementById('prestige-modal');
const prestigeRequirementEl = document.getElementById('prestige-requirement');
const prestigeGainEl = document.getElementById('prestige-gain');
const prestigeBonusEl = document.getElementById('prestige-bonus');
const prestigeCurrentEl = document.getElementById('prestige-current');
const prestigeSummaryEl = document.getElementById('prestige-summary');
const prestigeConfirmBtn = document.getElementById('prestige-confirm');
const prestigeCancelBtn = document.getElementById('prestige-cancel');

let clickerState = {
  total: 0,
  lifetime: 0,
  totalClicks: 0,
  clickPower: 1,
  autoRate: 0,
  multiplier: 1,
  prestige: 0,
  upgrades: {
    tap: 0,
    bot: 0,
    drone: 0,
    turbo: 0,
    factory: 0,
    overseer: 0,
    nexus: 0,
    synergy: 0
  }
};

let unlockedAchievements = new Set();

function saveClickerState() {
  try {
    localStorage.setItem('clickerState', JSON.stringify(clickerState));
    localStorage.setItem('unlockedAchievements', JSON.stringify([...unlockedAchievements]));
  } catch (e) {
    console.warn('Failed to save clicker state to localStorage:', e);
  }
}

function loadClickerState() {
  try {
    const saved = localStorage.getItem('clickerState');
    if (saved) {
      const parsed = JSON.parse(saved);
      const defaultUpgrades = {
        tap: 0,
        bot: 0,
        drone: 0,
        turbo: 0,
        factory: 0,
        overseer: 0,
        nexus: 0,
        synergy: 0
      };
      clickerState = {
        total: Number(parsed.total) || 0,
        lifetime: Number(parsed.lifetime) || 0,
        totalClicks: Number(parsed.totalClicks) || 0,
        clickPower: Number(parsed.clickPower) || 1,
        autoRate: Number(parsed.autoRate) || 0,
        multiplier: Number(parsed.multiplier) || 1,
        prestige: Number(parsed.prestige) || 0,
        upgrades: Object.assign({}, defaultUpgrades, parsed.upgrades || {})
      };
    }
    const savedAchievements = localStorage.getItem('unlockedAchievements');
    if (savedAchievements) {
      unlockedAchievements = new Set(JSON.parse(savedAchievements));
    }
  } catch (e) {
    console.warn('Failed to load clicker state from localStorage:', e);
  }
}

const clickerUpgrades = {
  tap: { name: 'Double Tap', baseCost: 20, description: '+1 click power', apply: () => { clickerState.clickPower += 1; } },
  bot: { name: 'Worker Bot', baseCost: 60, description: '+1 auto per second', apply: () => { clickerState.autoRate += 1; } },
  drone: { name: 'Drone Fleet', baseCost: 220, description: '+5 auto per second', apply: () => { clickerState.autoRate += 5; } },
  turbo: { name: 'Turbo Boost', baseCost: 500, description: 'x1.5 total multiplier', apply: () => { clickerState.multiplier *= 1.5; } },
  factory: { name: 'Factory Line', baseCost: 1400, description: '+12 click power and +10 auto/sec', apply: () => { clickerState.clickPower += 12; clickerState.autoRate += 10; } },
  overseer: { name: 'AI Overseer', baseCost: 3500, description: '+15 auto/sec and +8 click power', apply: () => { clickerState.autoRate += 15; clickerState.clickPower += 8; } },
  nexus: { name: 'Neural Nexus', baseCost: 8200, description: 'x2.0 multiplier', apply: () => { clickerState.multiplier *= 2.0; } },
  synergy: { name: 'Synergy Engine', baseCost: 15000, description: '+25 auto/sec, x1.3 multiplier', apply: () => { clickerState.autoRate += 25; clickerState.multiplier *= 1.3; } }
};

function getClickerUpgradeCost(key) {
  const upgrade = clickerUpgrades[key];
  const level = Number(clickerState.upgrades[key]) || 0;
  return Math.floor(upgrade.baseCost * Math.pow(1.45, level));
}

function formatNumber(value) {
  if (value >= 1000000) {
    return `${(value / 1000000).toFixed(2)}M`;
  }
  if (value >= 1000) {
    return `${(value / 1000).toFixed(2)}K`;
  }
  return Math.floor(value).toString();
}

function getClickerAchievements() {
  const allAchievements = [
    { id: 'first-spark', name: 'First Spark', description: 'Earn your first credits by clicking.' },
    { id: 'starter-empire', name: 'Starter Empire', description: 'Reach 100 total earned credits.' },
    { id: 'centennial', name: 'Centennial', description: 'Reach 100,000 lifetime credits.' },
    { id: 'automation', name: 'Automation', description: 'Generate at least 10 credits per second automatically.' },
    { id: 'industrial-giant', name: 'Industrial Giant', description: 'Earn 5,000 lifetime credits through progression.' },
    { id: 'mega-factory', name: 'Mega Factory', description: 'Generate 100 credits per second automatically.' },
    { id: 'prestige-legend', name: 'Prestige Legend', description: 'Reach at least 1 prestige rank.' },
    { id: 'prestige-emperor', name: 'Prestige Emperor', description: 'Reach 5 prestige ranks.' },
    { id: 'multiplier-master', name: 'Multiplier Master', description: 'Achieve a 10x total multiplier.' },
    { id: 'syndicate', name: 'Syndicate', description: 'Buy the AI Overseer upgrade.' },
    { id: 'neural-awakening', name: 'Neural Awakening', description: 'Buy the Neural Nexus upgrade.' },
    { id: 'million-milestone', name: 'Million Milestone', description: 'Reach 1,000,000 lifetime credits.' }
  ];

  return allAchievements.map(ach => {
    const isUnlocked = unlockedAchievements.has(ach.id);
    return {
      ...ach,
      unlocked: isUnlocked
    };
  });
}

function checkAchievementConditions() {
  if (clickerState.totalClicks >= 1 && !unlockedAchievements.has('first-spark')) {
    unlockedAchievements.add('first-spark');
  }
  if (clickerState.total >= 100 && !unlockedAchievements.has('starter-empire')) {
    unlockedAchievements.add('starter-empire');
  }
  if (clickerState.lifetime >= 100000 && !unlockedAchievements.has('centennial')) {
    unlockedAchievements.add('centennial');
  }
  if (clickerState.autoRate >= 10 && !unlockedAchievements.has('automation')) {
    unlockedAchievements.add('automation');
  }
  if (clickerState.lifetime >= 5000 && !unlockedAchievements.has('industrial-giant')) {
    unlockedAchievements.add('industrial-giant');
  }
  if (clickerState.autoRate >= 100 && !unlockedAchievements.has('mega-factory')) {
    unlockedAchievements.add('mega-factory');
  }
  if (clickerState.prestige >= 1 && !unlockedAchievements.has('prestige-legend')) {
    unlockedAchievements.add('prestige-legend');
  }
  if (clickerState.prestige >= 5 && !unlockedAchievements.has('prestige-emperor')) {
    unlockedAchievements.add('prestige-emperor');
  }
  if (clickerState.multiplier >= 10 && !unlockedAchievements.has('multiplier-master')) {
    unlockedAchievements.add('multiplier-master');
  }
  if (clickerState.upgrades.overseer >= 1 && !unlockedAchievements.has('syndicate')) {
    unlockedAchievements.add('syndicate');
  }
  if (clickerState.upgrades.nexus >= 1 && !unlockedAchievements.has('neural-awakening')) {
    unlockedAchievements.add('neural-awakening');
  }
  if (clickerState.lifetime >= 1000000 && !unlockedAchievements.has('million-milestone')) {
    unlockedAchievements.add('million-milestone');
  }
}

function getPrestigeRequirement() {
  return Math.floor(2500 * Math.pow(1.5, clickerState.prestige));
}

function gainClickerResources(amount) {
  clickerState.total += amount;
  clickerState.lifetime += amount;
  clickerState.totalClicks += amount > 0 ? 1 : 0;
  checkAchievementConditions();
  renderClicker();
}

function handleClickerClick() {
  const gain = clickerState.clickPower * clickerState.multiplier;
  gainClickerResources(gain);
}

function buyClickerUpgrade(key) {
  const cost = getClickerUpgradeCost(key);
  if (clickerState.total < cost) {
    return;
  }

  clickerState.total -= cost;
  clickerState.upgrades[key] += 1;
  clickerUpgrades[key].apply();
  checkAchievementConditions();
  renderClicker();
}

function openPrestigeModal() {
  const requirement = getPrestigeRequirement();
  const canPrestige = clickerState.lifetime >= requirement;
  const gain = Math.floor(clickerState.lifetime / requirement);
  const newPrestige = clickerState.prestige + gain;

  prestigeRequirementEl.textContent = canPrestige ? `Met: ${formatNumber(requirement)} lifetime credits` : `Need: ${formatNumber(requirement)} lifetime credits`;
  prestigeGainEl.textContent = `${gain} prestige`;
  prestigeBonusEl.textContent = `+${Math.max(1, gain)} click power and +${(gain * 0.2).toFixed(1)}x multiplier`;
  prestigeCurrentEl.textContent = `${clickerState.prestige} prestige`;
  prestigeSummaryEl.textContent = canPrestige
    ? `You will reset your run and gain ${gain} permanent prestige points.`
    : `Reach ${formatNumber(requirement)} lifetime credits to unlock prestige.`;

  prestigeConfirmBtn.disabled = !canPrestige;
  prestigeConfirmBtn.style.opacity = canPrestige ? '1' : '0.5';
  prestigeModal.classList.remove('hidden');
  prestigeModal.setAttribute('aria-hidden', 'false');
}

function closePrestigeModal() {
  prestigeModal.classList.add('hidden');
  prestigeModal.setAttribute('aria-hidden', 'true');
}

function prestigeClicker() {
  const requirement = getPrestigeRequirement();
  if (clickerState.lifetime < requirement) {
    closePrestigeModal();
    return;
  }

  const gainedPrestige = Math.floor(clickerState.lifetime / requirement);
  clickerState.prestige += gainedPrestige;
  clickerState.total = 0;
  clickerState.lifetime = 0;
  clickerState.totalClicks = 0;
  clickerState.clickPower = 1 + clickerState.prestige;
  clickerState.autoRate = 0;
  clickerState.multiplier = 1 + clickerState.prestige * 0.2;
  clickerState.upgrades = {
    tap: 0,
    bot: 0,
    drone: 0,
    turbo: 0,
    factory: 0,
    overseer: 0,
    nexus: 0,
    synergy: 0
  };
  checkAchievementConditions();
  closePrestigeModal();
  renderClicker();
}

function renderClickerUpgrades() {
  clickerUpgradesEl.innerHTML = '';

  Object.entries(clickerUpgrades).forEach(([key, upgrade]) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'clicker-upgrade';
    const cost = getClickerUpgradeCost(key);
    const level = Number(clickerState.upgrades[key]) || 0;
    card.innerHTML = `
      <strong>${upgrade.name} (Lv. ${level})</strong>
      <span>${upgrade.description}</span>
      <small>Cost: ${formatNumber(cost)}</small>
    `;
    card.disabled = clickerState.total < cost;
    card.addEventListener('click', () => buyClickerUpgrade(key));
    clickerUpgradesEl.appendChild(card);
  });
}

let lastAchievementState = [];

function renderClickerAchievements() {
  const currentState = getClickerAchievements();
  const stateChanged = JSON.stringify(lastAchievementState) !== JSON.stringify(currentState);
  
  if (!stateChanged) {
    return;
  }
  
  lastAchievementState = currentState;
  clickerAchievementsEl.innerHTML = '';
  currentState.forEach(achievement => {
    const item = document.createElement('div');
    item.className = `clicker-achievement ${achievement.unlocked ? 'unlocked' : ''}`;
    item.setAttribute('data-tooltip', achievement.description);
    item.textContent = achievement.name;
    clickerAchievementsEl.appendChild(item);
  });
}

function renderClicker() {
  clickerTotalEl.textContent = formatNumber(clickerState.total);
  clickerClickPowerEl.textContent = formatNumber(clickerState.clickPower * clickerState.multiplier);
  clickerAutoRateEl.textContent = formatNumber(clickerState.autoRate * clickerState.multiplier);
  clickerMultiplierEl.textContent = `${clickerState.multiplier.toFixed(1)}x`;
  clickerPrestigeCountEl.textContent = formatNumber(clickerState.prestige);
  renderClickerUpgrades();
  renderClickerAchievements();
  saveClickerState();
}

clickerMainBtn.addEventListener('click', handleClickerClick);
clickerPrestigeBtn.addEventListener('click', openPrestigeModal);
prestigeCancelBtn.addEventListener('click', closePrestigeModal);
prestigeConfirmBtn.addEventListener('click', prestigeClicker);
prestigeModal.addEventListener('click', (event) => {
  if (event.target.dataset.close === 'prestige') {
    closePrestigeModal();
  }
});

setInterval(() => {
  const production = clickerState.autoRate * clickerState.multiplier;
  if (production > 0) {
    gainClickerResources(production / 4);
  }
}, 250);

loadClickerState();
renderClicker();

const guessInput = document.getElementById('guess-input');
const guessButton = document.getElementById('guess-btn');
const guessResult = document.getElementById('guess-result');
const guessResetBtn = document.getElementById('guess-reset');

let secretNumber = randomNumber();
let guessAttempts = 0;

function randomNumber() {
  return Math.floor(Math.random() * 100) + 1;
}

function checkGuess() {
  const guess = Number(guessInput.value);

  if (!guess || guess < 1 || guess > 100) {
    guessResult.textContent = 'Enter a valid number from 1 to 100.';
    return;
  }

  guessAttempts += 1;

  if (guess < secretNumber) {
    guessResult.textContent = 'Too low! Try a higher number.';
  } else if (guess > secretNumber) {
    guessResult.textContent = 'Too high! Try a lower number.';
  } else {
    guessResult.textContent = `Correct! You got it in ${guessAttempts} attempts.`;
    guessButton.disabled = true;
    guessButton.style.opacity = '0.7';
  }

  guessInput.value = '';
  guessInput.focus();
}

function resetGuessGame() {
  secretNumber = randomNumber();
  guessAttempts = 0;
  guessInput.value = '';
  guessResult.textContent = 'A new number has been chosen. Good luck!';
  guessButton.disabled = false;
  guessButton.style.opacity = '1';
}

guessButton.addEventListener('click', checkGuess);
guessResetBtn.addEventListener('click', resetGuessGame);

const memoryGrid = document.getElementById('memory-grid');
const memoryResetBtn = document.getElementById('memory-reset');
const memoryMoves = document.getElementById('memory-moves');

const symbols = ['🎮', '🎯', '🚀', '⭐', '⚡', '🎲'];
let cards = [];
let flippedCards = [];
let matchedPairs = 0;
let moves = 0;
let lockBoard = false;

function buildMemoryBoard() {
  cards = [...symbols, ...symbols]
    .sort(() => Math.random() - 0.5)
    .map((symbol, index) => ({
      id: index,
      symbol,
      matched: false,
      revealed: false
    }));

  memoryGrid.innerHTML = '';
  cards.forEach(card => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'card';
    button.dataset.id = String(card.id);
    button.dataset.symbol = card.symbol;
    button.textContent = '❔';
    button.addEventListener('click', () => flipMemoryCard(button, card));
    memoryGrid.appendChild(button);
  });

  flippedCards = [];
  matchedPairs = 0;
  moves = 0;
  lockBoard = false;
  memoryMoves.textContent = 'Moves: 0';
}

function flipMemoryCard(button, card) {
  if (lockBoard || button.classList.contains('revealed') || card.matched) {
    return;
  }

  button.textContent = card.symbol;
  button.classList.add('revealed');
  flippedCards.push({ button, card });

  if (flippedCards.length === 2) {
    moves += 1;
    memoryMoves.textContent = `Moves: ${moves}`;

    const [first, second] = flippedCards;
    if (first.card.symbol === second.card.symbol) {
      first.card.matched = true;
      second.card.matched = true;
      first.button.classList.add('matched');
      second.button.classList.add('matched');
      matchedPairs += 1;
      flippedCards = [];

      if (matchedPairs === symbols.length) {
        memoryMoves.textContent = `You won in ${moves} moves!`;
      }
    } else {
      lockBoard = true;
      setTimeout(() => {
        first.button.textContent = '❔';
        second.button.textContent = '❔';
        first.button.classList.remove('revealed');
        second.button.classList.remove('revealed');
        flippedCards = [];
        lockBoard = false;
      }, 700);
    }
  }
}

memoryResetBtn.addEventListener('click', buildMemoryBoard);
buildMemoryBoard();
