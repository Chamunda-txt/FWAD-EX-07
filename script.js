const canvas = document.getElementById("drawingCanvas");
const ctx = canvas.getContext("2d");
const wrapper = document.querySelector(".canvas-wrapper");

const toolButtons = document.querySelectorAll(".tool-btn");
const colorPicker = document.getElementById("colorPicker");
const lineWidthInput = document.getElementById("lineWidth");
const widthValue = document.getElementById("widthValue");
const clearBtn = document.getElementById("clearBtn");
const downloadBtn = document.getElementById("downloadBtn");

let currentTool = "freehand";
let isDrawing = false;
let startX = 0;
let startY = 0;
let snapshot = null;

function initCanvasSize() {
  // Save existing drawing before resizing
  const tempCanvas = document.createElement("canvas");
  tempCanvas.width = canvas.width;
  tempCanvas.height = canvas.height;
  const tempCtx = tempCanvas.getContext("2d");
  if (canvas.width > 0 && canvas.height > 0) {
    tempCtx.drawImage(canvas, 0, 0);
  }

  canvas.width = wrapper.clientWidth;
  canvas.height = wrapper.clientHeight;

  // Fill white background
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Restore previous drawing
  if (tempCanvas.width > 0 && tempCanvas.height > 0) {
    ctx.drawImage(tempCanvas, 0, 0);
  }
}

window.addEventListener("load", initCanvasSize);
window.addEventListener("resize", initCanvasSize);

toolButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    toolButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentTool = btn.getAttribute("data-tool");
  });
});

lineWidthInput.addEventListener("input", () => {
  widthValue.textContent = lineWidthInput.value;
});

function getPointerPos(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: event.clientX - rect.left,
    y: event.clientY - rect.top
  };
}

function startDraw(event) {
  isDrawing = true;
  const pos = getPointerPos(event);
  startX = pos.x;
  startY = pos.y;

  ctx.lineWidth = Number(lineWidthInput.value);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = currentTool === "eraser" ? "#ffffff" : colorPicker.value;

  snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);

  if (currentTool === "freehand" || currentTool === "eraser") {
    ctx.beginPath();
    ctx.moveTo(startX, startY);
  }
}

function draw(event) {
  if (!isDrawing) return;
  const pos = getPointerPos(event);

  if (currentTool === "freehand" || currentTool === "eraser") {
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
    return;
  }

  // Restore snapshot for live shape preview
  ctx.putImageData(snapshot, 0, 0);
  ctx.beginPath();

  if (currentTool === "line") {
    ctx.moveTo(startX, startY);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  } else if (currentTool === "rectangle") {
    ctx.strokeRect(startX, startY, pos.x - startX, pos.y - startY);
  } else if (currentTool === "circle") {
    const radius = Math.hypot(pos.x - startX, pos.y - startY);
    ctx.arc(startX, startY, radius, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function stopDraw() {
  if (!isDrawing) return;
  isDrawing = false;
  ctx.closePath();
}

canvas.addEventListener("pointerdown", startDraw);
canvas.addEventListener("pointermove", draw);
canvas.addEventListener("pointerup", stopDraw);
canvas.addEventListener("pointerleave", stopDraw);

clearBtn.addEventListener("click", () => {
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
});

downloadBtn.addEventListener("click", () => {
  const link = document.createElement("a");
  link.download = "canvas-drawing.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
});
