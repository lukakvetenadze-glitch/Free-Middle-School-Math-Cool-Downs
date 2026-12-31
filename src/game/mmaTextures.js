import * as THREE from "three";
function makeCanvas(size = 256) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  return [canvas, ctx];
}
function finalizeColor(canvas, anisotropy) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}
function finalizeData(canvas, anisotropy) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}
function hash2(x, y, seed) {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
  return n - Math.floor(n);
}
function smoothNoise(x, y, seed) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy, seed);
  const b = hash2(ix + 1, iy, seed);
  const c = hash2(ix, iy + 1, seed);
  const d = hash2(ix + 1, iy + 1, seed);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}
function fbm(x, y, seed, octaves = 4) {
  let v = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    v += amp * smoothNoise(x * freq, y * freq, seed + i * 17);
    freq *= 2;
    amp *= 0.5;
  }
  return v;
}
function heightToNormalCanvas(size, heightAt, strength = 2.4) {
  const [c, ctx] = makeCanvas(size);
  const img = ctx.createImageData(size, size);
  const d = img.data;
  const eps = 1 / size;
  for (let y = 0; y < size; y++) {
    const v = y * eps;
    for (let x = 0; x < size; x++) {
      const u = x * eps;
      const hL = heightAt(u - eps, v);
      const hR = heightAt(u + eps, v);
      const hD = heightAt(u, v - eps);
      const hU = heightAt(u, v + eps);
      let nx = (hL - hR) * strength;
      let ny = (hD - hU) * strength;
      let nz = 1;
      const inv = 1 / Math.hypot(nx, ny, nz);
      nx *= inv;
      ny *= inv;
      nz *= inv;
      const idx = (y * size + x) * 4;
      d[idx] = Math.round((nx * 0.5 + 0.5) * 255);
      d[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      d[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
}
export function createSkinMap(baseHex, tattooSeed, anisotropy) {
  const size = 256;
  const [c, ctx] = makeCanvas(size);
  const base = new THREE.Color(baseHex);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);
  const img = ctx.getImageData(0, 0, size, size);
  const d = img.data;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const n = fbm(x * 0.045, y * 0.045, tattooSeed, 3);
      const warm = (n - 0.5) * 28;
      const blush = Math.max(0, 1 - Math.hypot((x - 128) / 110, (y - 90) / 85)) * 12;
      const i = (y * size + x) * 4;
      d[i] = Math.min(255, Math.max(0, base.r * 255 + warm + blush));
      d[i + 1] = Math.min(255, Math.max(0, base.g * 255 + warm * 0.85));
      d[i + 2] = Math.min(255, Math.max(0, base.b * 255 + warm * 0.72));
    }
  }
  ctx.putImageData(img, 0, 0);
  const shade = (cx, cy, rx, ry, a) => {
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, Math.max(rx, ry));
    g.addColorStop(0, `rgba(20,8,4,${a})`);
    g.addColorStop(1, "rgba(20,8,4,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  };
  shade(128, 108, 108, 18, 0.16);
  shade(128, 165, 10, 62, 0.12);
  if (tattooSeed % 3 !== 0) {
    ctx.strokeStyle = "rgba(18, 26, 38, 0.42)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    const ox = 34 + tattooSeed * 19 % 44;
    for (let i = 0; i < 5; i++) {
      ctx.moveTo(ox + i * 10, 68);
      ctx.lineTo(ox + i * 10 + (i % 2 === 0 ? 13 : -9), 174);
    }
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(ox + 20, 118, 24, 0, Math.PI * 1.5);
    ctx.stroke();
  }
  return finalizeColor(c, anisotropy);
}
export function createMuscleNormalMap(anisotropy) {
  const c = heightToNormalCanvas(
    256,
    (u, v) => {
      const pecL = Math.exp(-(((u - 0.34) / 0.14) ** 2 + ((v - 0.34) / 0.11) ** 2)) * 0.7;
      const pecR = Math.exp(-(((u - 0.66) / 0.14) ** 2 + ((v - 0.34) / 0.11) ** 2)) * 0.7;
      let abs = 0;
      for (let r = 0; r < 3; r++) {
        const rv = 0.56 + r * 0.11;
        abs += Math.exp(-(((u - 0.43) / 0.065) ** 2 + ((v - rv) / 0.042) ** 2)) * 0.32;
        abs += Math.exp(-(((u - 0.57) / 0.065) ** 2 + ((v - rv) / 0.042) ** 2)) * 0.32;
      }
      const pores = fbm(u * 26, v * 26, 11, 3) * 0.12;
      return pecL + pecR + abs + pores;
    },
    3.6
  );
  return finalizeData(c, anisotropy);
}
export function createSkinRoughnessMap(anisotropy) {
  const [c, ctx] = makeCanvas(256);
  const img = ctx.createImageData(256, 256);
  const d = img.data;
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      const sweatBand = Math.max(0, 1 - y / 200);
      const n = fbm(x * 0.06, y * 0.06, 41, 3);
      const rough = Math.round((0.68 - sweatBand * 0.28 - (n > 0.62 ? 0.24 : 0)) * 255);
      const val = Math.min(240, Math.max(40, rough));
      const i = (y * 256 + x) * 4;
      d[i] = val;
      d[i + 1] = val;
      d[i + 2] = val;
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return finalizeData(c, anisotropy);
}
export function createSkinAoMap(anisotropy) {
  const [c, ctx] = makeCanvas(256);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 256, 256);
  const g = ctx.createRadialGradient(128, 128, 30, 128, 128, 138);
  g.addColorStop(0, "rgba(255,255,255,0)");
  g.addColorStop(1, "rgba(90,90,90,0.45)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = "rgba(110,110,110,0.28)";
  ctx.fillRect(122, 118, 12, 120);
  return finalizeData(c, anisotropy);
}
export function createShortsMap(primary, trim, anisotropy) {
  const [c, ctx] = makeCanvas(256);
  ctx.fillStyle = primary;
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = "rgba(255,255,255,0.06)";
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 256; i += 6) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }
  ctx.fillStyle = trim;
  ctx.fillRect(0, 0, 256, 30);
  ctx.fillRect(0, 224, 256, 18);
  ctx.fillRect(24, 0, 16, 256);
  ctx.fillRect(216, 0, 16, 256);
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.fillRect(0, 30, 256, 4);
  ctx.fillRect(0, 220, 256, 4);
  return finalizeColor(c, anisotropy);
}
export function createLeatherNormalMap(anisotropy) {
  const c = heightToNormalCanvas(
    128,
    (u, v) => fbm(u * 28, v * 28, 73, 3),
    4.5
  );
  return finalizeData(c, anisotropy);
}
export function createChainLinkTexture(anisotropy) {
  const [c, ctx] = makeCanvas(128);
  ctx.clearRect(0, 0, 128, 128);
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 4;
  for (let i = -128; i <= 256; i += 24) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 128, 128);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(i, 128);
    ctx.lineTo(i + 128, 0);
    ctx.stroke();
  }
  const tex = finalizeColor(c, anisotropy);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3.5, 1.35);
  return tex;
}
export function createCanvasMatTexture(arena, anisotropy) {
  const [c, ctx] = makeCanvas(1024);
  if (arena === "grand-garden") {
    ctx.fillStyle = "#cfcac0";
    ctx.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 6500; i++) {
      const x = i * 193 % 1024;
      const y = i * 317 % 1024;
      ctx.fillStyle = i % 2 === 0 ? "rgba(0,0,0,0.038)" : "rgba(255,255,255,0.05)";
      ctx.fillRect(x, y, 5, 2);
    }
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.arc(512, 512, 345, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "#d97706";
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(512, 512, 190, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 60; i++) {
      const a = i * 2.3 % (Math.PI * 2);
      const r = 35 + i * 17 % 270;
      ctx.fillStyle = "rgba(65,58,50,0.09)";
      ctx.beginPath();
      ctx.ellipse(512 + Math.cos(a) * r, 512 + Math.sin(a) * r, 22 + i % 24, 7, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 64px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("GRAND GARDEN", 512, 500);
    ctx.fillStyle = "#b45309";
    ctx.font = "bold 28px sans-serif";
    ctx.fillText("CHAMPIONSHIP SERIES", 512, 558);
  } else {
    ctx.fillStyle = "#928876";
    ctx.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 7e3; i++) {
      const x = i * 157 % 1024;
      const y = i * 281 % 1024;
      ctx.fillStyle = i % 3 === 0 ? "rgba(60,48,34,0.12)" : "rgba(235,220,190,0.06)";
      ctx.fillRect(x, y, 6, 3);
    }
    ctx.strokeStyle = "#e5e7eb";
    ctx.lineWidth = 18;
    ctx.strokeRect(150, 150, 724, 724);
    ctx.strokeStyle = "#dc2626";
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.arc(512, 512, 195, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#18181b";
    ctx.font = "bold 58px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("BACKYARD BRAWL", 512, 512);
  }
  const [rc, rctx] = makeCanvas(512);
  rctx.fillStyle = "#b8b8b8";
  rctx.fillRect(0, 0, 512, 512);
  const rg = rctx.createRadialGradient(256, 256, 18, 256, 256, 250);
  rg.addColorStop(0, "#525252");
  rg.addColorStop(0.55, "#8c8c8c");
  rg.addColorStop(1, "#d8d8d8");
  rctx.fillStyle = rg;
  rctx.fillRect(0, 0, 512, 512);
  const normalCanvas = heightToNormalCanvas(
    256,
    (u, v) => Math.sin(u * 180) * Math.sin(v * 180) * 0.25 + fbm(u * 18, v * 18, 9, 2) * 0.4,
    1.9
  );
  return {
    map: finalizeColor(c, anisotropy),
    roughnessMap: finalizeData(rc, anisotropy),
    normalMap: finalizeData(normalCanvas, anisotropy)
  };
}
export function createContactShadowTexture() {
  const [c, ctx] = makeCanvas(128);
  const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 62);
  g.addColorStop(0, "rgba(0,0,0,0.62)");
  g.addColorStop(0.55, "rgba(0,0,0,0.24)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
export function createSoftGlowTexture() {
  const [c, ctx] = makeCanvas(128);
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 60);
  g.addColorStop(0, "rgba(255,255,255,0.95)");
  g.addColorStop(0.4, "rgba(255,255,255,0.35)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
