// Perceptual frame hashes (dHash, 64 bit → 16 hex chars) for the uploaded
// video. Similar footage gives hashes a few bits apart.
export async function extractVisualHashes(file, frames = 8) {
  if (!file || !String(file.type).startsWith("video/")) return [];
  const url = URL.createObjectURL(file);
  const video = document.createElement("video");
  video.muted = true;
  video.playsInline = true;
  video.preload = "auto";
  video.src = url;
  const canvas = document.createElement("canvas");
  canvas.width = 9;
  canvas.height = 8;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });

  const once = (event) =>
    new Promise((resolve, reject) => {
      const t = setTimeout(() => reject(new Error("timeout")), 6000);
      video.addEventListener(event, () => {
        clearTimeout(t);
        resolve();
      }, { once: true });
      video.addEventListener("error", () => {
        clearTimeout(t);
        reject(new Error("video error"));
      }, { once: true });
    });

  try {
    await once("loadeddata");
    const duration = Number.isFinite(video.duration) ? video.duration : 0;
    if (!duration) return [];
    const hashes = [];
    for (let i = 0; i < frames; i += 1) {
      video.currentTime = Math.min(duration - 0.05, (duration * (i + 0.5)) / frames);
      await once("seeked");
      ctx.drawImage(video, 0, 0, 9, 8);
      const { data } = ctx.getImageData(0, 0, 9, 8);
      let bits = "";
      for (let y = 0; y < 8; y += 1) {
        for (let x = 0; x < 8; x += 1) {
          const a = (y * 9 + x) * 4;
          const b = (y * 9 + x + 1) * 4;
          const la = data[a] * 0.299 + data[a + 1] * 0.587 + data[a + 2] * 0.114;
          const lb = data[b] * 0.299 + data[b + 1] * 0.587 + data[b + 2] * 0.114;
          bits += la > lb ? "1" : "0";
        }
      }
      let hex = "";
      for (let k = 0; k < 64; k += 4) hex += parseInt(bits.slice(k, k + 4), 2).toString(16);
      hashes.push(hex);
    }
    return hashes;
  } catch {
    return [];
  } finally {
    URL.revokeObjectURL(url);
    video.removeAttribute("src");
  }
}
