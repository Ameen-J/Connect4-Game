import React, { useState } from "react";
import "./index.css";

const ROWS = 6;
const COLS = 7;
const HUMAN_PLAYER = "X";
const AI_PLAYER = "O";
const DEPTH_LIMIT = 5;

const createBoard = () => Array.from({ length: ROWS }, () => Array(COLS).fill(null));

export default function Connect4() {
  const [board, setBoard] = useState(createBoard());
  const [message, setMessage] = useState("");

  const isValidMove = (col) => board[0][col] === null;

  const dropPiece = (b, col, player) => {
    const newBoard = b.map((r) => [...r]);
    for (let row = ROWS - 1; row >= 0; row--) {
      if (newBoard[row][col] === null) {
        newBoard[row][col] = player;
        break;
      }
    }
    return newBoard;
  };

  const checkWin = (b, player) => {
    for (let r = 0; r < ROWS; r++)
      for (let c = 0; c < COLS - 3; c++)
        if (b[r][c] === player && b[r][c + 1] === player && b[r][c + 2] === player && b[r][c + 3] === player)
          return true;
    for (let r = 0; r < ROWS - 3; r++)
      for (let c = 0; c < COLS; c++)
        if (b[r][c] === player && b[r + 1][c] === player && b[r + 2][c] === player && b[r + 3][c] === player)
          return true;
    for (let r = 0; r < ROWS - 3; r++)
      for (let c = 0; c < COLS - 3; c++)
        if (b[r][c] === player && b[r + 1][c + 1] === player && b[r + 2][c + 2] === player && b[r + 3][c + 3] === player)
          return true;
    for (let r = 3; r < ROWS; r++)
      for (let c = 0; c < COLS - 3; c++)
        if (b[r][c] === player && b[r - 1][c + 1] === player && b[r - 2][c + 2] === player && b[r - 3][c + 3] === player)
          return true;
    return false;
  };

  const evaluateBoard = (b) => {
    let score = 0;
    const scoreWindow = (w) => {
      const ai = w.filter((v) => v === AI_PLAYER).length;
      const human = w.filter((v) => v === HUMAN_PLAYER).length;
      if (ai === 4) return 1000;
      if (human === 4) return -1000;
      return ai - human;
    };

    for (let r = 0; r < ROWS; r++)
      for (let c = 0; c < COLS - 3; c++)
        score += scoreWindow([b[r][c], b[r][c + 1], b[r][c + 2], b[r][c + 3]]);
    for (let r = 0; r < ROWS - 3; r++)
      for (let c = 0; c < COLS; c++)
        score += scoreWindow([b[r][c], b[r + 1][c], b[r + 2][c], b[r + 3][c]]);
    for (let r = 0; r < ROWS - 3; r++)
      for (let c = 0; c < COLS - 3; c++)
        score += scoreWindow([b[r][c], b[r + 1][c + 1], b[r + 2][c + 2], b[r + 3][c + 3]]);
    for (let r = 3; r < ROWS; r++)
      for (let c = 0; c < COLS - 3; c++)
        score += scoreWindow([b[r][c], b[r - 1][c + 1], b[r - 2][c + 2], b[r - 3][c + 3]]);

    return score;
  };

  const minimax = (b, depth, alpha, beta, maximizing) => {
    if (depth === 0 || checkWin(b, HUMAN_PLAYER) || checkWin(b, AI_PLAYER)) return [null, evaluateBoard(b)];

    let bestMove = null;

    if (maximizing) {
      let maxEval = -Infinity;
      for (let c = 0; c < COLS; c++) {
        if (isValidMove(c)) {
          const newB = dropPiece(b, c, AI_PLAYER);
          const [, evalScore] = minimax(newB, depth - 1, alpha, beta, false);
          if (evalScore > maxEval) {
            maxEval = evalScore;
            bestMove = c;
          }
          alpha = Math.max(alpha, evalScore);
          if (beta <= alpha) break;
        }
      }
      return [bestMove, maxEval];
    } else {
      let minEval = Infinity;
      for (let c = 0; c < COLS; c++) {
        if (isValidMove(c)) {
          const newB = dropPiece(b, c, HUMAN_PLAYER);
          const [, evalScore] = minimax(newB, depth - 1, alpha, beta, true);
          if (evalScore < minEval) {
            minEval = evalScore;
            bestMove = c;
          }
          beta = Math.min(beta, evalScore);
          if (beta <= alpha) break;
        }
      }
      return [bestMove, minEval];
    }
  };

  const handlePlayerMove = (col) => {
    if (!isValidMove(col) || message) return;
    const newB = dropPiece(board, col, HUMAN_PLAYER);
    setBoard(newB);
    if (checkWin(newB, HUMAN_PLAYER)) return setMessage("You win!");
    setTimeout(() => aiMakeMove(newB), 400);
  };

  const aiMakeMove = (b = board) => {
    const [aiMove] = minimax(b, DEPTH_LIMIT, -Infinity, Infinity, true);
    if (aiMove !== null) {
      const newB = dropPiece(b, aiMove, AI_PLAYER);
      setBoard(newB);
      if (checkWin(newB, AI_PLAYER)) setMessage("AI wins!");
    }
  };

  const resetGame = () => {
    setBoard(createBoard());
    setMessage("");
  };

  return (
    <div className="game-container">
      <h1>Connect 4</h1>
      <div id="game-board" style={{ display: "grid", gridTemplateColumns: `repeat(${COLS}, 60px)` }}>
        {board.map((row, rIdx) =>
          row.map((cell, cIdx) => (
            <div
              key={`${rIdx}-${cIdx}`}
              className={`cell ${cell === HUMAN_PLAYER ? "playerX" : cell === AI_PLAYER ? "playerO" : ""}`}
              onClick={() => handlePlayerMove(cIdx)}
            >
              {cell}
            </div>
          ))
        )}
      </div>
      <div>
        <button onClick={() => aiMakeMove()}>AI Move</button>
        <button onClick={resetGame}>Restart</button>
      </div>
      <p id="message">{message}</p>
    </div>
  );
}
