import * as THREE from 'three';

function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

// Soft feathered radial cloud sprite for realistic billowing tire dust
export function createDustSpriteTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    2,
    size / 2,
    size / 2,
    size / 2
  );
  grad.addColorStop(0, 'rgba(235, 226, 212, 0.85)');
  grad.addColorStop(0.32, 'rgba(205, 195, 182, 0.48)');
  grad.addColorStop(0.68, 'rgba(155, 162, 175, 0.16)');
  grad.addColorStop(1, 'rgba(120, 130, 145, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

// Weathered asphalt road texture with tire tracks & mineral aggregate
export function createAsphaltTexture() {
  const w = 256;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#242933';
  ctx.fillRect(0, 0, w, h);

  // Subtle darker tire-wear lanes
  const leftLane = ctx.createLinearGradient(w * 0.18, 0, w * 0.42, 0);
  leftLane.addColorStop(0, 'rgba(12,15,22,0)');
  leftLane.addColorStop(0.5, 'rgba(12,15,22,0.38)');
  leftLane.addColorStop(1, 'rgba(12,15,22,0)');
  ctx.fillStyle = leftLane;
  ctx.fillRect(0, 0, w, h);

  const rightLane = ctx.createLinearGradient(w * 0.58, 0, w * 0.82, 0);
  rightLane.addColorStop(0, 'rgba(12,15,22,0)');
  rightLane.addColorStop(0.5, 'rgba(12,15,22,0.38)');
  rightLane.addColorStop(1, 'rgba(12,15,22,0)');
  ctx.fillStyle = rightLane;
  ctx.fillRect(0, 0, w, h);

  // Fine mineral grain speckles
  for (let i = 0; i < 4500; i++) {
    const x = hash(i * 1.3) * w;
    const y = hash(i * 2.7) * h;
    const bright = hash(i * 4.1) > 0.5;
    ctx.fillStyle = bright ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.08)';
    ctx.fillRect(x, y, 1.5, 1.5);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 55);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Natural dark gravel / rocky terrain texture (replaces blocky wireframe)
export function createTerrainTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#1e2530';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 5000; i++) {
    const x = hash(i * 3.1) * size;
    const y = hash(i * 5.7) * size;
    const r = 1 + hash(i * 7.3) * 2.5;
    const tone = hash(i * 9.1);
    if (tone > 0.65) {
      ctx.fillStyle = 'rgba(148, 163, 184, 0.06)';
    } else if (tone > 0.3) {
      ctx.fillStyle = 'rgba(51, 65, 85, 0.14)';
    } else {
      ctx.fillStyle = 'rgba(10, 14, 24, 0.18)';
    }
    ctx.fillRect(x, y, r, r);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(22, 65);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Illuminated glass skyscraper window grid for distant tech skyline
export function createSkylineTexture() {
  const w = 128;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, w, h);

  const cols = 8;
  const rows = 24;
  const padX = 4;
  const padY = 3;
  const winW = w / cols - padX * 2;
  const winH = h / rows - padY * 2;

  for (let r = 1; r < rows - 1; r++) {
    for (let c = 0; c < cols; c++) {
      const n = hash(r * 31 + c * 17);
      if (n > 0.35) {
        ctx.fillStyle =
          n > 0.82
            ? 'rgba(125, 211, 252, 0.85)'
            : n > 0.6
            ? 'rgba(226, 232, 240, 0.55)'
            : 'rgba(56, 189, 248, 0.3)';
        ctx.fillRect(c * (w / cols) + padX, r * (h / rows) + padY, winW, winH);
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Equirectangular twilight reflection map for glossy automotive clearcoat paint
export function createCarEnvMap() {
  const w = 256;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#0f2547');
  grad.addColorStop(0.42, '#4f7cac');
  grad.addColorStop(0.5, '#e2e8f0');
  grad.addColorStop(0.56, '#334155');
  grad.addColorStop(1, '#090d16');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle overhead streetlamp / studio specular bands
  ctx.fillStyle = 'rgba(255, 250, 235, 0.72)';
  ctx.fillRect(28, 22, 64, 8);
  ctx.fillRect(148, 26, 72, 7);
  ctx.fillStyle = 'rgba(125, 211, 252, 0.45)';
  ctx.fillRect(10, 56, 236, 4);

  const tex = new THREE.CanvasTexture(canvas);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Custom IND • KESHAV 0045 automotive license plate (high-res crisp text)
export function createLicensePlateTexture(text = 'KESHAV 0045') {
  const w = 512;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, w, h);

  // Blue IND band on left
  ctx.fillStyle = '#1d4ed8';
  ctx.fillRect(0, 0, 54, h);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('IND', 27, h / 2);

  // Crisp dark border
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, w - 8, h - 8);

  // Bold plate number: KESHAV 0045
  ctx.fillStyle = '#090d16';
  ctx.font = 'bold 54px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 282, h / 2 + 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Crisp architectural signage texture for the 7 roadside landmarks
export function createLandmarkSignTexture(title, subtitle) {
  const w = 512;
  const h = 160;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#091124';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, w - 12, h - 12);

  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 24px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(subtitle.toUpperCase(), w / 2, 54);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 46px sans-serif';
  ctx.fillText(title.toUpperCase(), w / 2, 114);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

