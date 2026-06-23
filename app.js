(() => {
  "use strict";

  const PALETTE = [
    "#000000", "#ffffff", "#ef4444", "#f97316",
    "#eab308", "#22c55e", "#22d3ee", "#3b82f6",
    "#8b5cf6", "#ec4899", "#92400e", "#64748b",
    "#06283d", "#10b981", "#facc15", "#f43f5e",
  ];

  const grid = document.getElementById("grid");
  const colorPicker = document.getElementById("colorPicker");
  const swatches = document.getElementById("swatches");
  const sizeRange = document.getElementById("sizeRange");
  const sizeLabel = document.getElementById("sizeLabel");
  const showGrid = document.getElementById("showGrid");
  const clearBtn = document.getElementById("clearBtn");
  const exportBtn = document.getElementById("exportBtn");
  const tools = document.querySelectorAll(".tool");

  let size = parseInt(sizeRange.value, 10);
  let currentColor = colorPicker.value;
  let currentTool = "pen";
  let isDrawing = false;

  // ---- 调色板 ----
  PALETTE.forEach((color, i) => {
    const sw = document.createElement("div");
    sw.className = "swatch" + (i === 6 ? " active" : "");
    sw.style.background = color;
    sw.dataset.color = color;
    sw.addEventListener("click", () => {
      currentColor = color;
      colorPicker.value = color;
      document.querySelectorAll(".swatch").forEach((s) => s.classList.remove("active"));
      sw.classList.add("active");
    });
    swatches.appendChild(sw);
  });

  colorPicker.addEventListener("input", (e) => {
    currentColor = e.target.value;
    document.querySelectorAll(".swatch").forEach((s) => s.classList.remove("active"));
  });

  // ---- 工具切换 ----
  tools.forEach((btn) => {
    btn.addEventListener("click", () => {
      tools.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentTool = btn.dataset.tool;
    });
  });

  // ---- 构建网格 ----
  function buildGrid() {
    grid.innerHTML = "";
    grid.style.gridTemplateColumns = `repeat(${size}, 1fr)`;
    grid.style.gridTemplateRows = `repeat(${size}, 1fr)`;
    grid.classList.toggle("show-lines", showGrid.checked);
    for (let i = 0; i < size * size; i++) {
      const cell = document.createElement("div");
      cell.className = "cell";
      cell.dataset.index = i;
      grid.appendChild(cell);
    }
  }

  function applyTool(cell) {
    if (!cell || !cell.classList.contains("cell")) return;
    if (currentTool === "pen") {
      cell.style.background = currentColor;
    } else if (currentTool === "eraser") {
      cell.style.background = "transparent";
    } else if (currentTool === "fill") {
      floodFill(parseInt(cell.dataset.index, 10));
    }
  }

  function floodFill(startIndex) {
    const cells = grid.children;
    const target = cells[startIndex].style.background;
    if (target === currentColor) return;
    const stack = [startIndex];
    const visited = new Set();
    while (stack.length) {
      const idx = stack.pop();
      if (visited.has(idx) || idx < 0 || idx >= size * size) continue;
      visited.add(idx);
      const cell = cells[idx];
      if (cell.style.background !== target) continue;
      cell.style.background = currentColor;
      const row = Math.floor(idx / size);
      const col = idx % size;
      if (col > 0) stack.push(idx - 1);
      if (col < size - 1) stack.push(idx + 1);
      if (row > 0) stack.push(idx - size);
      if (row < size - 1) stack.push(idx + size);
    }
  }

  // ---- 鼠标 / 触摸事件 ----
  grid.addEventListener("mousedown", (e) => {
    isDrawing = true;
    applyTool(e.target);
  });
  grid.addEventListener("mouseover", (e) => {
    if (isDrawing && currentTool !== "fill") applyTool(e.target);
  });
  window.addEventListener("mouseup", () => (isDrawing = false));

  grid.addEventListener("touchstart", (e) => {
    e.preventDefault();
    const t = document.elementFromPoint(e.touches[0].clientX, e.touches[0].clientY);
    applyTool(t);
  }, { passive: false });
  grid.addEventListener("touchmove", (e) => {
    e.preventDefault();
    if (currentTool === "fill") return;
    const t = document.elementFromPoint(e.touches[0].clientX, e.touches[0].clientY);
    applyTool(t);
  }, { passive: false });

  // ---- 控件 ----
  sizeRange.addEventListener("input", () => {
    size = parseInt(sizeRange.value, 10);
    sizeLabel.textContent = size;
    buildGrid();
  });

  showGrid.addEventListener("change", () => {
    grid.classList.toggle("show-lines", showGrid.checked);
  });

  clearBtn.addEventListener("click", () => {
    [...grid.children].forEach((c) => (c.style.background = "transparent"));
  });

  // ---- 导出 PNG ----
  exportBtn.addEventListener("click", () => {
    const scale = 20;
    const canvas = document.createElement("canvas");
    canvas.width = size * scale;
    canvas.height = size * scale;
    const ctx = canvas.getContext("2d");
    [...grid.children].forEach((cell, i) => {
      const bg = cell.style.background;
      if (!bg || bg === "transparent") return;
      ctx.fillStyle = bg;
      const row = Math.floor(i / size);
      const col = i % size;
      ctx.fillRect(col * scale, row * scale, scale, scale);
    });
    const link = document.createElement("a");
    link.download = `gen_pixel_${size}x${size}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  });

  buildGrid();
})();
