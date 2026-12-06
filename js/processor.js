function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

function whitenBackground(ctx, width, height, contrast = 1.6, threshold = 190) {
  const imgData = ctx.getImageData(0, 0, width, height);
  const d = imgData.data;

  for (let i = 0; i < d.length; i += 4) {
    for (let c = 0; c < 3; c++) {
      d[i + c] = Math.min(255, Math.max(0, (d[i + c] - 128) * contrast + 128));
    }
    if (d[i] > threshold && d[i + 1] > threshold && d[i + 2] > threshold) {
      d[i] = d[i + 1] = d[i + 2] = 255;
    }
  }
  ctx.putImageData(imgData, 0, 0);
}

function padJpegBytes(uint8, targetBytes) {
  const len = uint8.length;
  if (len >= targetBytes || uint8[len - 2] !== 0xff || uint8[len - 1] !== 0xd9) {
    return uint8;
  }

  let needed = targetBytes - len;
  const chunks = [uint8.slice(0, len - 2)];

  while (needed > 4) {
    const chunkSize = Math.min(needed - 4, 60000);
    const segLen = chunkSize + 2;
    const seg = new Uint8Array(chunkSize + 4);
    seg[0] = 0xff;
    seg[1] = 0xfe;
    seg[2] = (segLen >> 8) & 0xff;
    seg[3] = segLen & 0xff;
    seg.fill(0x20, 4);
    chunks.push(seg);
    needed -= chunkSize + 4;
  }
  chunks.push(new Uint8Array([0xff, 0xd9]));

  const total = chunks.reduce((acc, c) => acc + c.length, 0);
  const merged = new Uint8Array(total);
  let offset = 0;
  for (const c of chunks) {
    merged.set(c, offset);
    offset += c.length;
  }
  return merged;
}

export async function processImage(img, { width, height, minKb, maxKb, format, mode, whiten }) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);

  const iw = img.width;
  const ih = img.height;

  if (mode === "stretch") {
    ctx.drawImage(img, 0, 0, width, height);
  } else if (mode === "pad") {
    const scale = Math.min(width / iw, height / ih);
    const nw = iw * scale;
    const nh = ih * scale;
    ctx.drawImage(img, (width - nw) / 2, (height - nh) / 2, nw, nh);
  } else {
    const scale = Math.max(width / iw, height / ih);
    const nw = iw * scale;
    const nh = ih * scale;
    ctx.drawImage(img, (width - nw) / 2, (height - nh) / 2, nw, nh);
  }

  if (whiten) {
    whitenBackground(ctx, width, height);
  }

  const minBytes = minKb * 1024;
  const maxBytes = maxKb * 1024;
  let bestBlob = null;

  if (format === "image/png") {
    bestBlob = await canvasToBlob(canvas, format);
  } else {
    let low = 0.05;
    let high = 1.0;
    for (let i = 0; i < 8; i++) {
      const mid = (low + high) / 2;
      const blob = await canvasToBlob(canvas, format, mid);
      if (blob.size <= maxBytes) {
        bestBlob = blob;
        low = mid;
      } else {
        high = mid;
      }
    }
    if (!bestBlob) {
      bestBlob = await canvasToBlob(canvas, format, 0.05);
    }
  }

  if (format === "image/jpeg" && bestBlob.size < minBytes) {
    const idealBytes = Math.floor((minBytes + maxBytes) / 2);
    const buf = new Uint8Array(await bestBlob.arrayBuffer());
    const padded = padJpegBytes(buf, idealBytes);
    bestBlob = new Blob([padded], { type: "image/jpeg" });
  }

  const ext = format.split("/")[1].replace("jpeg", "jpg");
  return { blob: bestBlob, ext, width, height, sizeKb: bestBlob.size / 1024 };
}