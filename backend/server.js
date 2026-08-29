const express = require("express");
const cors = require("cors");
const { solveBacktracking } = require("./algorithms/backtracking");
const { solveWarnsdorff } = require("./algorithms/warnsdorff");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

function validateInput(body) {
  const boardSize = Number(body.boardSize);
  const startX = Number(body.startX);
  const startY = Number(body.startY);

  if (!Number.isInteger(boardSize) || boardSize < 5 || boardSize > 12) {
    return "boardSize must be an integer between 5 and 12";
  }
  if (
    !Number.isInteger(startX) || !Number.isInteger(startY) ||
    startX < 0 || startY < 0 || startX >= boardSize || startY >= boardSize
  ) {
    return "start position must be inside the board";
  }
  return null;
}

// Solve with a single chosen algorithm
app.post("/api/solve", (req, res) => {
  const { boardSize, startX, startY, algorithm } = req.body;
  const error = validateInput(req.body);
  if (error) return res.status(400).json({ error });

  let result;
  if (algorithm === "warnsdorff") {
    result = solveWarnsdorff(Number(boardSize), Number(startX), Number(startY));
  } else {
    result = solveBacktracking(Number(boardSize), Number(startX), Number(startY));
  }
  res.json(result);
});

// Run both algorithms on the same board/start for side-by-side comparison
app.post("/api/compare", (req, res) => {
  const { boardSize, startX, startY } = req.body;
  const error = validateInput(req.body);
  if (error) return res.status(400).json({ error });

  const n = Number(boardSize), sx = Number(startX), sy = Number(startY);
  const warnsdorff = solveWarnsdorff(n, sx, sy);
  const backtracking = solveBacktracking(n, sx, sy);

  res.json({ warnsdorff, backtracking });
});

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

app.listen(PORT, () => {
  console.log(`Knight's Tour API listening on http://localhost:${PORT}`);
});
