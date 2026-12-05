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

  const IMAGE_SOURCES = {
    cello: {
      src: "images/cello.jpg",
      focalX: 0.45,
      focalY: 0.28
    }
  };

  const loadedImages = {};

  function computeCoverRect(imgW, imgH, boxW, boxH, focalX = 0.5, focalY = 0.5) {
    const imgAspect = imgW / imgH;
    const boxAspect = boxW / boxH;
    let sx = 0;
    let sy = 0;
    let sw = imgW;
    let sh = imgH;

    if (imgAspect > boxAspect) {
      sw = imgH * boxAspect;
      sx = (imgW - sw) * focalX;
    } else {
      sh = imgW / boxAspect;
      sy = (imgH - sh) * focalY;
    }

    return { sx, sy, sw, sh };
  }

  Object.entries(IMAGE_SOURCES).forEach(([key, meta]) => {
    const img = new Image();
    img.onload = () => {
      loadedImages[key] = {
        img,
        drawRect: computeCoverRect(
          img.naturalWidth,
          img.naturalHeight,
          LOGICAL_SIZE,
          LOGICAL_SIZE,
          meta.focalX,
          meta.focalY
        )
      };
    };
    img.src = meta.src;
  });

  let activeKey = null;
  let pinnedKey = null;
  let t = 0;

  function currentKey() {
    return activeKey || pinnedKey;
  }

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

  function drawFrame(advance = true) {
    if (advance) {
      t += 0.015;
    }

    const key = currentKey();
    if (key && loadedImages[key]) {
      const { img, drawRect } = loadedImages[key];
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, LOGICAL_SIZE, LOGICAL_SIZE);
      ctx.drawImage(
        img,
        drawRect.sx,
        drawRect.sy,
        drawRect.sw,
        drawRect.sh,
        0,
        0,
        LOGICAL_SIZE,
        LOGICAL_SIZE
      );
      return;
    }

    drawFlowyAscii();
  }

  document.querySelectorAll(".hoverable-text[data-image]").forEach((el) => {
    const key = el.getAttribute("data-image");
    el.addEventListener("mouseenter", () => {
      activeKey = key;
      drawFrame(false);
    });
    el.addEventListener("mouseleave", () => {
      if (activeKey === key) activeKey = null;
      drawFrame(false);
    });
    el.addEventListener("focus", () => {
      activeKey = key;
      drawFrame(false);
    });
    el.addEventListener("blur", () => {
      if (activeKey === key) activeKey = null;
      drawFrame(false);
    });
    el.addEventListener("click", () => {
      pinnedKey = pinnedKey === key ? null : key;
      drawFrame(false);
    });
  });

  function loop() {
    drawFrame(true);
    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
})();
