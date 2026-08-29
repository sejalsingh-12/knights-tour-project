// Knight's Tour — Warnsdorff's Heuristic
// Greedy strategy: always move the knight to the reachable square with the
// FEWEST onward moves. Intuition: squares with few options are the ones most
// likely to get "stranded" later, so visit them while we still can.
// No backtracking — O(n^2) moves, each doing O(1) work (8 neighbours), so
// it scales to large boards where plain backtracking becomes infeasible.

const MOVES = [
  [2, 1], [1, 2], [-1, 2], [-2, 1],
  [-2, -1], [-1, -2], [1, -2], [2, -1],
];

function isInside(x, y, n) {
  return x >= 0 && y >= 0 && x < n && y < n;
}

function accessibility(board, x, y, n) {
  let count = 0;
  for (const [dx, dy] of MOVES) {
    const nx = x + dx, ny = y + dy;
    if (isInside(nx, ny, n) && board[ny][nx] === -1) count++;
  }
  return count;
}

/**
 * Solves Knight's Tour using Warnsdorff's rule.
 * Returns { path, steps, success, timeMs }
 * success = false means the greedy walk got stuck before visiting all cells
 * (rare, but possible with this heuristic — it is not a guaranteed algorithm).
 */
function solveWarnsdorff(n, startX, startY) {
  const startTime = Date.now();
  const board = Array.from({ length: n }, () => Array(n).fill(-1));
  let x = startX, y = startY;
  board[y][x] = 0;
  const path = [[x, y]];

  for (let move = 1; move < n * n; move++) {
    let best = null;
    let bestAccess = Infinity;

    for (const [dx, dy] of MOVES) {
      const nx = x + dx, ny = y + dy;
      if (isInside(nx, ny, n) && board[ny][nx] === -1) {
        const acc = accessibility(board, nx, ny, n);
        if (acc < bestAccess) {
          bestAccess = acc;
          best = [nx, ny];
        }
      }
    }

    if (!best) {
      // Stuck: no unvisited neighbour reachable
      return {
        algorithm: "warnsdorff",
        success: false,
        path,
        steps: path.length,
        timeMs: Date.now() - startTime,
      };
    }

    [x, y] = best;
    board[y][x] = move;
    path.push([x, y]);
  }

  return {
    algorithm: "warnsdorff",
    success: true,
    path,
    steps: path.length,
    timeMs: Date.now() - startTime,
  };
}

module.exports = { solveWarnsdorff };
