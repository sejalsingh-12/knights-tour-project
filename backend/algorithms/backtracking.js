// Knight's Tour — Backtracking (with Warnsdorff-ordered branching to keep it tractable)
// Classic DSA approach: try a move, recurse, undo ("backtrack") if it leads nowhere.

const MOVES = [
  [2, 1], [1, 2], [-1, 2], [-2, 1],
  [-2, -1], [-1, -2], [1, -2], [2, -1],
];

function isInside(x, y, n) {
  return x >= 0 && y >= 0 && x < n && y < n;
}

function countOnwardMoves(board, x, y, n) {
  let count = 0;
  for (const [dx, dy] of MOVES) {
    const nx = x + dx, ny = y + dy;
    if (isInside(nx, ny, n) && board[ny][nx] === -1) count++;
  }
  return count;
}

/**
 * Solves Knight's Tour using recursive backtracking.
 * To keep runtime bounded on larger boards, candidate moves at each
 * step are explored in Warnsdorff order (fewest onward options first) —
 * a common optimization taught alongside plain backtracking.
 *
 * Returns { path, steps, visitedOrder, success, nodesExplored, timedOut }
 */
function solveBacktracking(n, startX, startY, { nodeLimit = 2_000_000, timeLimitMs = 4000 } = {}) {
  const board = Array.from({ length: n }, () => Array(n).fill(-1));
  const path = [[startX, startY]];
  board[startY][startX] = 0;

  const startTime = Date.now();
  let nodesExplored = 0;
  let timedOut = false;

  function backtrack(x, y, moveCount) {
    if (moveCount === n * n) return true;

    nodesExplored++;
    if (nodesExplored > nodeLimit || Date.now() - startTime > timeLimitMs) {
      timedOut = true;
      return false;
    }

    // Order candidate moves by Warnsdorff heuristic (fewest onward moves first)
    const candidates = [];
    for (const [dx, dy] of MOVES) {
      const nx = x + dx, ny = y + dy;
      if (isInside(nx, ny, n) && board[ny][nx] === -1) {
        candidates.push([nx, ny, countOnwardMoves(board, nx, ny, n)]);
      }
    }
    candidates.sort((a, b) => a[2] - b[2]);

    for (const [nx, ny] of candidates) {
      board[ny][nx] = moveCount;
      path.push([nx, ny]);

      if (backtrack(nx, ny, moveCount + 1)) return true;

      // undo — this is the "backtrack" step
      board[ny][nx] = -1;
      path.pop();

      if (timedOut) return false;
    }
    return false;
  }

  const success = backtrack(startX, startY, 1);
  const timeMs = Date.now() - startTime;

  return {
    algorithm: "backtracking",
    success,
    timedOut,
    path: success ? path : path.slice(), // partial path returned even on failure
    steps: path.length,
    nodesExplored,
    timeMs,
  };
}

module.exports = { solveBacktracking, MOVES, isInside };
