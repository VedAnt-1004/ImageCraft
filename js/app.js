import { PRESETS } from "./presets.js";
import { processImage } from "./processor.js";

const els = {
  presetList: document.getElementById("presetList"),
  dropzone: document.getElementById("dropzone"),
  fileInput: document.getElementById("fileInput"),
  fileLabel: document.getElementById("fileLabel"),
  width: document.getElementById("width"),
  height: document.getElementById("height"),
  minKb: document.getElementById("minKb"),
  maxKb: document.getElementById("maxKb"),
  format: document.getElementById("format"),
  mode: document.getElementById("mode"),
  whiten: document.getElementById("whiten"),
  processBtn: document.getElementById("processBtn"),
  downloadBtn: document.getElementById("downloadBtn"),
  resultBox: document.getElementById("resultBox"),
  stats: document.getElementById("stats"),
  preview: document.getElementById("preview"),
};

let loadedImg = null;
let originalName = "image";
let currentResult = null;
let previewUrl = null;
let customBtn = null;

function setActivePreset(activeBtn) {
  document.querySelectorAll(".preset-btn").forEach((b) => b.classList.remove("active"));
  if (activeBtn) activeBtn.classList.add("active");
}

function renderPresets() {
  PRESETS.forEach((preset) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "preset-btn";
    btn.textContent = preset.label;
    btn.addEventListener("click", () => applyPreset(preset, btn));
    els.presetList.appendChild(btn);
  });

  customBtn = document.createElement("button");
  customBtn.type = "button";
  customBtn.className = "preset-btn active";
  customBtn.textContent = "Custom";
  customBtn.addEventListener("click", () => {
    setActivePreset(customBtn);
    els.width.focus();
  });
  els.presetList.appendChild(customBtn);
}

function applyPreset(preset, activeBtn) {
  els.width.value = preset.width;
  els.height.value = preset.height;
  els.minKb.value = preset.minKb;
  els.maxKb.value = preset.maxKb;
  els.format.value = preset.format;
  els.mode.value = preset.mode;
  els.whiten.checked = preset.whiten;

  setActivePreset(activeBtn);
}

function loadFile(file) {
  originalName = file.name.replace(/\.[^/.]+$/, "");
  els.fileLabel.textContent = `Selected: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`;

  const img = new Image();
  const objectUrl = URL.createObjectURL(file);
  img.onload = () => {
    URL.revokeObjectURL(objectUrl);
    loadedImg = img;
    els.processBtn.disabled = false;
  };
  img.src = objectUrl;
}

// Switch active pill to "Custom" whenever any input is manually changed
const manualFields = [
  els.width,
  els.height,
  els.minKb,
  els.maxKb,
  els.format,
  els.mode,
  els.whiten,
];
manualFields.forEach((field) => {
  field.addEventListener("input", () => setActivePreset(customBtn));
  field.addEventListener("change", () => setActivePreset(customBtn));
});

// File upload & drag-and-drop
els.dropzone.addEventListener("click", () => els.fileInput.click());
els.dropzone.addEventListener("dragover", (e) => {
  e.preventDefault();
  els.dropzone.classList.add("drag");
});
els.dropzone.addEventListener("dragleave", () => els.dropzone.classList.remove("drag"));
els.dropzone.addEventListener("drop", (e) => {
  e.preventDefault();
  els.dropzone.classList.remove("drag");
  if (e.dataTransfer.files[0]) loadFile(e.dataTransfer.files[0]);
});
els.fileInput.addEventListener("change", (e) => {
  if (e.target.files[0]) loadFile(e.target.files[0]);
});

// Process & preview
els.processBtn.addEventListener("click", async () => {
  if (!loadedImg) return;

  const options = {
    width: parseInt(els.width.value, 10),
    height: parseInt(els.height.value, 10),
    minKb: parseFloat(els.minKb.value) || 0,
    maxKb: parseFloat(els.maxKb.value),
    format: els.format.value,
    mode: els.mode.value,
    whiten: els.whiten.checked,
  };

  currentResult = await processImage(loadedImg, options);

  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = URL.createObjectURL(currentResult.blob);

  els.stats.textContent = `Ready: ${currentResult.width} × ${currentResult.height} px | ${currentResult.sizeKb.toFixed(2)} KB | ${currentResult.ext.toUpperCase()}`;
  els.preview.src = previewUrl;
  els.resultBox.classList.remove("hidden");
  els.downloadBtn.classList.remove("hidden");
});

// Download
els.downloadBtn.addEventListener("click", () => {
  if (!currentResult || !previewUrl) return;
  const a = document.createElement("a");
  a.href = previewUrl;
  a.download = `${originalName}_${currentResult.width}x${currentResult.height}.${currentResult.ext}`;
  a.click();
});

renderPresets();