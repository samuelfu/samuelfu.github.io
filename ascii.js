(() => {
  const canvas = document.getElementById("ascii-canvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  const LOGICAL_SIZE = 550;
  const COLS = 70;
  const ROWS = 55;
  const CELL_W = LOGICAL_SIZE / COLS;
  const CELL_H = 10;

  const dpr = window.devicePixelRatio || 1;
  canvas.width = LOGICAL_SIZE * dpr;
  canvas.height = LOGICAL_SIZE * dpr;
  ctx.scale(dpr, dpr);

  function renderGrid() {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, LOGICAL_SIZE, LOGICAL_SIZE);
    ctx.font = "10px monospace";
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(0, 0, 0, 0.8)";

    for (let row = 0; row < ROWS; row++) {
      const drawY = row * CELL_H + 5;
      for (let col = 0; col < COLS; col++) {
        const drawX = col * CELL_W + CELL_W / 2;
        ctx.globalAlpha = 0.25;
        ctx.fillText("'", drawX, drawY);
      }
    }
    ctx.globalAlpha = 1;
  }

  renderGrid();
})();
