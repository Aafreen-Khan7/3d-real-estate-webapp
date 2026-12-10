import * as THREE from 'three';

function makeCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('2D canvas context unavailable');
  }
  return [canvas, ctx];
}

export function createTravertineMaps(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const [albedoCanvas, aCtx] = makeCanvas(512);
  const [bumpCanvas, bCtx] = makeCanvas(512);

  aCtx.fillStyle = '#E8E1D3';
  aCtx.fillRect(0, 0, 512, 512);

  bCtx.fillStyle = '#909090';
  bCtx.fillRect(0, 0, 512, 512);

  // Sedimentary Roman travertine horizontal strata & porous micro-pits
  for (let y = 0; y < 512; y += 2) {
    const wave = Math.sin(y * 0.065) * 8 + Math.cos(y * 0.19) * 4;
    const tone = 224 + Math.round(wave);
    aCtx.fillStyle = `rgba(${tone}, ${tone - 7}, ${tone - 19}, 0.34)`;
    aCtx.fillRect(0, y, 512, 2);

    const bTone = 144 + Math.round(wave * 1.4);
    bCtx.fillStyle = `rgb(${bTone}, ${bTone}, ${bTone})`;
    bCtx.fillRect(0, y, 512, 1);
  }

  // Subtle natural mineral pores
  for (let i = 0; i < 900; i++) {
    const x = (i * 197) % 512;
    const y = (i * 89) % 512;
    const w = 3 + (i % 9);
    aCtx.fillStyle = 'rgba(165, 154, 138, 0.22)';
    aCtx.fillRect(x, y, w, 1.5);
    bCtx.fillStyle = 'rgba(85, 85, 85, 0.45)';
    bCtx.fillRect(x, y, w, 1.5);
  }

  // Crisp ashlar stone course joints
  aCtx.strokeStyle = 'rgba(128, 118, 104, 0.26)';
  aCtx.lineWidth = 2;
  bCtx.strokeStyle = 'rgb(60, 60, 60)';
  bCtx.lineWidth = 2.5;

  for (let row = 0; row < 4; row++) {
    const y = row * 128;
    aCtx.beginPath();
    aCtx.moveTo(0, y);
    aCtx.lineTo(512, y);
    aCtx.stroke();

    bCtx.beginPath();
    bCtx.moveTo(0, y);
    bCtx.lineTo(512, y);
    bCtx.stroke();

    const offset = row % 2 === 0 ? 0 : 128;
    for (let x = offset; x < 512; x += 256) {
      aCtx.beginPath();
      aCtx.moveTo(x, y);
      aCtx.lineTo(x, y + 128);
      aCtx.stroke();

      bCtx.beginPath();
      bCtx.moveTo(x, y);
      bCtx.lineTo(x, y + 128);
      bCtx.stroke();
    }
  }

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 2);
  map.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 2);
  bumpMap.anisotropy = maxAnisotropy;

  return { map, bumpMap };
}

export function createCedarSlatsMaps(
  maxAnisotropy: number,
  charred = false,
): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const [albedoCanvas, aCtx] = makeCanvas(512);
  const [bumpCanvas, bCtx] = makeCanvas(512);

  aCtx.fillStyle = charred ? '#262421' : '#966642';
  aCtx.fillRect(0, 0, 512, 512);

  bCtx.fillStyle = '#B8B8B8';
  bCtx.fillRect(0, 0, 512, 512);

  const slatCount = 18;
  const slatWidth = 512 / slatCount;

  for (let i = 0; i < slatCount; i++) {
    const x = i * slatWidth;
    const delta = ((i * 23) % 19) - 9;

    if (charred) {
      const v = 36 + delta;
      aCtx.fillStyle = `rgb(${v + 4}, ${v + 2}, ${v})`;
    } else {
      aCtx.fillStyle = `rgb(${154 + delta}, ${105 + Math.round(delta * 0.7)}, ${67 + Math.round(delta * 0.5)})`;
    }
    aCtx.fillRect(x + 2, 0, slatWidth - 4, 512);

    // Fine vertical wood grain
    for (let g = 0; g < 6; g++) {
      const gx = x + 4 + ((g * 5 + i * 3) % Math.max(4, slatWidth - 8));
      aCtx.fillStyle = charred ? 'rgba(18, 16, 15, 0.35)' : 'rgba(88, 54, 30, 0.22)';
      aCtx.fillRect(gx, 0, 1.2, 512);
    }

    // Shadow gap groove between planks
    aCtx.fillStyle = charred ? '#11100E' : '#4A301D';
    aCtx.fillRect(x, 0, 2.5, 512);

    bCtx.fillStyle = '#383838';
    bCtx.fillRect(x, 0, 3, 512);
  }

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2.5, 1);
  map.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2.5, 1);
  bumpMap.anisotropy = maxAnisotropy;

  return { map, bumpMap };
}

export function createBasaltTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256);
  ctx.fillStyle = '#363532';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 1600; i++) {
    const x = (i * 67) % 256;
    const y = (i * 113) % 256;
    const shade = 46 + (i % 18);
    ctx.fillStyle = `rgb(${shade}, ${shade - 1}, ${shade - 3})`;
    ctx.fillRect(x, y, 3, 2);
  }

  ctx.strokeStyle = 'rgba(20, 19, 18, 0.35)';
  ctx.lineWidth = 1.5;
  for (let y = 0; y < 256; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4, 2);
  texture.anisotropy = maxAnisotropy;
  return texture;
}

export function createTerrainTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512);
  ctx.fillStyle = '#878A70';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 6000; i++) {
    const x = (i * 73) % 512;
    const y = (i * 137) % 512;
    const r = 1 + (i % 3);
    ctx.fillStyle =
      i % 4 === 0
        ? 'rgba(116, 122, 92, 0.28)'
        : i % 4 === 1
          ? 'rgba(160, 152, 124, 0.24)'
          : i % 4 === 2
            ? 'rgba(94, 102, 76, 0.22)'
            : 'rgba(136, 134, 108, 0.2)';
    ctx.fillRect(x, y, r, r);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(14, 14);
  texture.anisotropy = maxAnisotropy;
  return texture;
}

export function createWaterBumpTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 2) {
    for (let x = 0; x < 256; x += 2) {
      const wave =
        Math.sin(x * 0.12 + y * 0.09) * 20 +
        Math.cos(x * 0.06 - y * 0.17) * 18 +
        Math.sin((x + y) * 0.22) * 8;
      const v = Math.max(0, Math.min(255, Math.round(128 + wave)));
      ctx.fillStyle = `rgb(${v}, ${v}, ${v})`;
      ctx.fillRect(x, y, 2, 2);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3.5, 2);
  texture.anisotropy = maxAnisotropy;
  return texture;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256);
  const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 124);
  grad.addColorStop(0, 'rgba(26, 24, 20, 0.54)');
  grad.addColorStop(0.52, 'rgba(26, 24, 20, 0.22)');
  grad.addColorStop(1, 'rgba(26, 24, 20, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  return new THREE.CanvasTexture(canvas);
}
