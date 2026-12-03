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

  let t = 0;

  function drawFlowyAscii() {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, LOGICAL_SIZE, LOGICAL_SIZE);

    ctx.font = "10px monospace";
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(0, 0, 0, 0.8)";

    for (let row = 0; row < ROWS; row++) {
      const y = row * CELL_H;
      const drawY = y + 5;
      const d = Math.abs(y - 275);
      const k = 50 * Math.sin(0.8 * t - 0.02 * d);
      const inDotBand = row > 16.5 && row < 38.5;
      const sinYDot = inDotBand ? Math.sin(0.03 * y - 0.8 * t) : 0;

      for (let col = 0; col < COLS; col++) {
        const x = col * CELL_W;
        const drawX = x + CELL_W / 2;

        const c = 0.5 * Math.sin(0.01 * x + 0.5 * t) + 0.3 * Math.sin(0.02 * x - 0.3 * t);
        const S = Math.atan2(
          30 * Math.sin(0.02 * y + 0.6 * t + c),
          40 * Math.cos(0.015 * x + 0.4 * t) + k
        );

        const angleMod = (S + Math.sin(0.05 * x + 0.05 * y + 2 * t) * (1 - d / 275)) % (2 * Math.PI);

        let ch;
        if (angleMod < Math.PI / 4 || angleMod > (7 * Math.PI) / 4) {
          ch = "'";
        } else if (angleMod < (3 * Math.PI) / 4) {
          ch = "/";
        } else if (angleMod < (5 * Math.PI) / 4) {
          ch = ",";
        } else {
          ch = "\\";
        }

        if (inDotBand && Math.sin(0.02 * x + 1.2 * t) * sinYDot > 0.7) {
          ch = ".";
        }

        ctx.globalAlpha = 0.2 + 0.5 * Math.abs(Math.sin(S + 0.5 * t));
        ctx.fillText(ch, drawX, drawY);
      }
    }
    ctx.globalAlpha = 1;
  }

  function loop() {
    t += 0.015;
    drawFlowyAscii();
    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
})();
