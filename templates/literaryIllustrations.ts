import { LiteraryLayerSettings, PostBrandingSettings, TemplateDecorationType } from '@/types/studio';

export function isLiteraryDecoration(type: TemplateDecorationType): boolean {
  return type.startsWith('lit-');
}

export interface LiteraryZoneMetrics {
  safeTop: number;
  safeBottom: number;
  sceneX: number;
  sceneY: number;
  sceneW: number;
  sceneH: number;
}

export function getLiteraryZoneMetrics(
  w: number,
  h: number,
  layers?: LiteraryLayerSettings
): LiteraryZoneMetrics {
  const s = w / 1080;
  const inset = 46 * s;
  const ratio = h / w;

  // Responsive bottom scene height across 1:1, 4:5, and 9:16
  const sceneH =
    ratio > 1.55 ? 500 * s : ratio > 1.15 ? 410 * s : 355 * s;

  const showMasthead = layers?.showMasthead ?? true;
  const showTopBranches = layers?.showTopBranches ?? true;
  const showBottomScene = layers?.showBottomScene ?? true;

  const safeTop = showMasthead ? 226 * s : showTopBranches ? 155 * s : 92 * s;
  const sceneY = h - inset - sceneH;
  const safeBottom = showBottomScene ? sceneY - 14 * s : h - 86 * s;

  return {
    safeTop,
    safeBottom,
    sceneX: inset,
    sceneY,
    sceneW: w - inset * 2,
    sceneH,
  };
}

// Helper: draw soft organic watercolor blob wash
function drawWatercolorWash(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: string,
  alpha: number
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, ry / Math.max(1, rx));
  const g = ctx.createRadialGradient(0, 0, rx * 0.1, 0, 0, rx);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(245, 241, 235, 0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Helper: draw delicate flying bird silhouette
function drawBird(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
  alpha = 0.72
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.globalAlpha = alpha;
  ctx.lineWidth = Math.max(1.5, size * 0.14);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - size, y + size * 0.35);
  ctx.quadraticCurveTo(x - size * 0.45, y - size * 0.25, x, y + size * 0.08);
  ctx.quadraticCurveTo(x + size * 0.45, y - size * 0.25, x + size, y + size * 0.35);
  ctx.stroke();
  ctx.restore();
}

// Helper: draw botanical olive leaf
function drawLeaf(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  len: number,
  color: string,
  alpha = 0.8
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.48, -len * 0.32, len, 0);
  ctx.quadraticCurveTo(len * 0.48, len * 0.32, 0, 0);
  ctx.fill();
  ctx.restore();
}

// Helper: draw vintage hanging or standing lantern with warm radial glow
function drawLantern(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  glowAlpha = 0.65
) {
  ctx.save();
  // Warm radial candlelight aura
  const glow = ctx.createRadialGradient(x, y + 18 * scale, 2, x, y + 18 * scale, 78 * scale);
  glow.addColorStop(0, `rgba(245, 185, 88, ${glowAlpha})`);
  glow.addColorStop(0.45, `rgba(229, 138, 60, ${glowAlpha * 0.42})`);
  glow.addColorStop(1, 'rgba(229, 138, 60, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y + 18 * scale, 78 * scale, 0, Math.PI * 2);
  ctx.fill();

  // Lantern cap & frame
  ctx.strokeStyle = '#3B281E';
  ctx.fillStyle = '#3B281E';
  ctx.lineWidth = 2.2 * scale;
  ctx.beginPath();
  ctx.arc(x, y - 4 * scale, 5 * scale, 0, Math.PI * 2);
  ctx.stroke();

  // Dome cap
  ctx.beginPath();
  ctx.moveTo(x - 14 * scale, y + 4 * scale);
  ctx.quadraticCurveTo(x, y - 4 * scale, x + 14 * scale, y + 4 * scale);
  ctx.closePath();
  ctx.fill();

  // Glass amber body
  ctx.fillStyle = '#F7C96E';
  ctx.globalAlpha = 0.92;
  ctx.beginPath();
  ctx.moveTo(x - 11 * scale, y + 5 * scale);
  ctx.lineTo(x + 11 * scale, y + 5 * scale);
  ctx.lineTo(x + 9 * scale, y + 32 * scale);
  ctx.lineTo(x - 9 * scale, y + 32 * scale);
  ctx.closePath();
  ctx.fill();

  // Inner flame
  ctx.fillStyle = '#FFF5D6';
  ctx.beginPath();
  ctx.ellipse(x, y + 19 * scale, 3 * scale, 6 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  // Frame bars & base
  ctx.globalAlpha = 1;
  ctx.strokeStyle = '#3B281E';
  ctx.strokeRect(x - 10 * scale, y + 5 * scale, 20 * scale, 27 * scale);
  ctx.beginPath();
  ctx.moveTo(x, y + 5 * scale);
  ctx.lineTo(x, y + 32 * scale);
  ctx.stroke();
  ctx.fillStyle = '#3B281E';
  ctx.fillRect(x - 13 * scale, y + 32 * scale, 26 * scale, 5 * scale);
  ctx.restore();
}

// Helper: draw seated person silhouette
function drawSeatedPerson(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  color: string,
  facingRight = true
) {
  ctx.save();
  ctx.translate(x, y);
  if (!facingRight) ctx.scale(-1, 1);
  ctx.fillStyle = color;

  // Head
  ctx.beginPath();
  ctx.arc(2 * scale, -36 * scale, 7.5 * scale, 0, Math.PI * 2);
  ctx.fill();

  // Torso leaning slightly contemplatively
  ctx.beginPath();
  ctx.moveTo(-6 * scale, -27 * scale);
  ctx.quadraticCurveTo(6 * scale, -28 * scale, 9 * scale, -8 * scale);
  ctx.lineTo(18 * scale, 4 * scale);
  ctx.lineTo(13 * scale, 18 * scale);
  ctx.lineTo(6 * scale, 18 * scale);
  ctx.lineTo(8 * scale, 6 * scale);
  ctx.lineTo(-7 * scale, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// Helper: draw standing lonely person silhouette
function drawStandingPerson(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  color: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;

  // Head
  ctx.beginPath();
  ctx.arc(0, -56 * scale, 7.5 * scale, 0, Math.PI * 2);
  ctx.fill();

  // Shoulders & coat/shawl silhouette
  ctx.beginPath();
  ctx.moveTo(-10 * scale, -45 * scale);
  ctx.quadraticCurveTo(0, -48 * scale, 10 * scale, -45 * scale);
  ctx.lineTo(13 * scale, -14 * scale);
  ctx.lineTo(6 * scale, -14 * scale);
  ctx.lineTo(5 * scale, 0);
  ctx.lineTo(1 * scale, 0);
  ctx.lineTo(0, -18 * scale);
  ctx.lineTo(-1 * scale, 0);
  ctx.lineTo(-5 * scale, 0);
  ctx.lineTo(-6 * scale, -14 * scale);
  ctx.lineTo(-13 * scale, -14 * scale);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// Helper: draw hand-painted style rose blossom
function drawRose(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  angle = -0.35
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  // Stem & olive leaves
  ctx.strokeStyle = '#4F6143';
  ctx.lineWidth = 3 * scale;
  ctx.beginPath();
  ctx.moveTo(0, 8 * scale);
  ctx.quadraticCurveTo(-4 * scale, 36 * scale, -8 * scale, 64 * scale);
  ctx.stroke();
  drawLeaf(ctx, -2 * scale, 30 * scale, -0.7, 24 * scale, '#4F6143', 0.9);
  drawLeaf(ctx, -4 * scale, 42 * scale, 2.5, 22 * scale, '#6B7B54', 0.85);

  // Outer burgundy petals
  ctx.fillStyle = '#8B1E24';
  ctx.beginPath();
  ctx.arc(-6 * scale, 0, 12 * scale, 0, Math.PI * 2);
  ctx.arc(6 * scale, 0, 12 * scale, 0, Math.PI * 2);
  ctx.arc(0, -6 * scale, 13 * scale, 0, Math.PI * 2);
  ctx.fill();

  // Inner warmer crimson petals
  ctx.fillStyle = '#B33238';
  ctx.beginPath();
  ctx.arc(0, -2 * scale, 9 * scale, 0, Math.PI * 2);
  ctx.fill();

  // Spiral highlight
  ctx.strokeStyle = '#F2C6BE';
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 1.6 * scale;
  ctx.beginPath();
  ctx.arc(0, -2 * scale, 5 * scale, 0.2, 4.4);
  ctx.stroke();

  ctx.restore();
}

// Helper: draw layered pine/countryside tree silhouette
function drawLushTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  height: number,
  trunkColor: string,
  leafColor1: string,
  leafColor2: string
) {
  ctx.save();
  ctx.strokeStyle = trunkColor;
  ctx.lineCap = 'round';
  ctx.lineWidth = height * 0.055;
  ctx.beginPath();
  ctx.moveTo(x, baseY);
  ctx.quadraticCurveTo(x - height * 0.04, baseY - height * 0.35, x, baseY - height * 0.62);
  ctx.stroke();

  // Branches
  ctx.lineWidth = height * 0.025;
  ctx.beginPath();
  ctx.moveTo(x, baseY - height * 0.45);
  ctx.lineTo(x - height * 0.22, baseY - height * 0.68);
  ctx.moveTo(x, baseY - height * 0.5);
  ctx.lineTo(x + height * 0.24, baseY - height * 0.72);
  ctx.stroke();

  // Watercolor foliage clusters
  const blobs = [
    [-0.18, -0.68, 0.24, leafColor1, 0.88],
    [0.18, -0.68, 0.23, leafColor1, 0.85],
    [0, -0.82, 0.28, leafColor2, 0.9],
    [-0.28, -0.58, 0.16, leafColor2, 0.75],
    [0.28, -0.6, 0.16, leafColor1, 0.78],
  ] as const;
  for (const [bx, by, br, col, al] of blobs) {
    ctx.fillStyle = col;
    ctx.globalAlpha = al;
    ctx.beginPath();
    ctx.arc(x + bx * height, baseY + by * height, br * height, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// Layer 2: Thin Burgundy Ornamental Border + Vintage Corners
export function drawLiteraryBorder(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  borderColor = '#8B1E24'
): void {
  const s = w / 1080;
  const m1 = 36 * s;
  const m2 = 46 * s;

  ctx.save();
  // Outer thin frame
  ctx.strokeStyle = borderColor;
  ctx.globalAlpha = 0.82;
  ctx.lineWidth = 2.4 * s;
  ctx.strokeRect(m1, m1, w - m1 * 2, h - m1 * 2);

  // Inner subtle frame
  ctx.globalAlpha = 0.42;
  ctx.lineWidth = 1.2 * s;
  ctx.strokeRect(m2, m2, w - m2 * 2, h - m2 * 2);

  // Vintage corner scroll brackets
  const drawCorner = (cx: number, cy: number, sx: number, sy: number) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(sx, sy);
    ctx.strokeStyle = borderColor;
    ctx.globalAlpha = 0.85;
    ctx.lineWidth = 2 * s;

    // Ornamental double scroll
    ctx.beginPath();
    ctx.moveTo(0, 44 * s);
    ctx.quadraticCurveTo(6 * s, 10 * s, 44 * s, 0);
    ctx.moveTo(10 * s, 30 * s);
    ctx.quadraticCurveTo(14 * s, 14 * s, 30 * s, 10 * s);
    ctx.stroke();

    // Small corner diamond dot
    ctx.fillStyle = borderColor;
    ctx.beginPath();
    ctx.arc(14 * s, 14 * s, 3.2 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  drawCorner(m1, m1, 1, 1);
  drawCorner(w - m1, m1, -1, 1);
  drawCorner(m1, h - m1, 1, -1);
  drawCorner(w - m1, h - m1, -1, -1);
  ctx.restore();
}

// Layer 3: Top Overhanging Vintage Branches & Flying Birds
export function drawLiteraryTopBranches(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number
): void {
  const s = w / 1080;
  const inset = 46 * s;
  ctx.save();
  ctx.beginPath();
  ctx.rect(inset, inset, w - inset * 2, h - inset * 2);
  ctx.clip();

  // Top-left gentle olive branch
  ctx.strokeStyle = '#6F5643';
  ctx.globalAlpha = 0.72;
  ctx.lineWidth = 2.6 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(inset - 4 * s, 96 * s);
  ctx.quadraticCurveTo(125 * s, 106 * s, 212 * s, 148 * s);
  ctx.moveTo(118 * s, 106 * s);
  ctx.quadraticCurveTo(156 * s, 82 * s, 198 * s, 86 * s);
  ctx.stroke();

  const leftLeaves: Array<[number, number, number, number, string]> = [
    [94, 96, -0.5, 22, '#4F6143'],
    [130, 114, 0.7, 20, '#6B7B54'],
    [164, 128, -0.3, 21, '#4F6143'],
    [194, 142, 0.4, 19, '#6B7B54'],
    [156, 86, -0.4, 18, '#6B7B54'],
    [192, 84, 0.2, 17, '#4F6143'],
  ];
  for (const [lx, ly, ang, len, col] of leftLeaves) {
    drawLeaf(ctx, lx * s, ly * s, ang, len * s, col, 0.78);
  }

  // Top-right gentle olive branch
  ctx.strokeStyle = '#6F5643';
  ctx.globalAlpha = 0.72;
  ctx.beginPath();
  ctx.moveTo(w - inset + 4 * s, 102 * s);
  ctx.quadraticCurveTo(w - 130 * s, 114 * s, w - 216 * s, 152 * s);
  ctx.moveTo(w - 122 * s, 112 * s);
  ctx.quadraticCurveTo(w - 160 * s, 84 * s, w - 200 * s, 88 * s);
  ctx.stroke();

  const rightLeaves: Array<[number, number, number, number, string]> = [
    [984, 100, 3.6, 22, '#4F6143'],
    [946, 118, 2.4, 20, '#6B7B54'],
    [912, 134, 3.3, 21, '#4F6143'],
    [882, 148, 2.7, 19, '#6B7B54'],
    [920, 88, 3.5, 18, '#6B7B54'],
    [886, 86, 2.9, 17, '#4F6143'],
  ];
  for (const [lx, ly, ang, len, col] of rightLeaves) {
    drawLeaf(ctx, lx * s, ly * s, ang, len * s, col, 0.78);
  }

  // Delicate birds near top corners
  drawBird(ctx, 250 * s, 104 * s, 11 * s, '#4A3B32', 0.55);
  drawBird(ctx, 282 * s, 88 * s, 8 * s, '#4A3B32', 0.45);
  drawBird(ctx, w - 256 * s, 110 * s, 10 * s, '#4A3B32', 0.52);

  ctx.restore();
}

// Layer 4: Top Literary Masthead ("অব্যক্ত উপাখ্যান" + "মনের কথা, জীবনের গল্প" + Feather Ornament)
export function drawLiteraryMasthead(
  ctx: CanvasRenderingContext2D,
  w: number,
  branding: PostBrandingSettings,
  fontFamily: string,
  accentColor = '#8B1E24'
): void {
  const s = w / 1080;
  const cx = w / 2;
  const brandColor = branding.color || accentColor;
  const fontCSS = `"${fontFamily}", "Noto Serif Bengali", "Noto Sans Bengali", serif`;

  ctx.save();

  // Small literary feather/nib ornament at very top
  ctx.strokeStyle = '#8B735E';
  ctx.fillStyle = '#8B735E';
  ctx.globalAlpha = 0.8;
  ctx.lineWidth = 1.8 * s;
  ctx.beginPath();
  ctx.moveTo(cx - 56 * s, 72 * s);
  ctx.lineTo(cx - 16 * s, 72 * s);
  ctx.moveTo(cx + 16 * s, 72 * s);
  ctx.lineTo(cx + 56 * s, 72 * s);
  ctx.stroke();

  // Miniature quill nib diamond
  ctx.beginPath();
  ctx.moveTo(cx, 62 * s);
  ctx.lineTo(cx + 7 * s, 72 * s);
  ctx.lineTo(cx, 82 * s);
  ctx.lineTo(cx - 7 * s, 72 * s);
  ctx.closePath();
  ctx.fill();

  // Brand Title: অব্যক্ত উপাখ্যান
  let yCursor = 92 * s;
  if (branding.showBrand && branding.brandName.trim()) {
    const titlePx = Math.max(28, Math.min(44, branding.fontSize * 1.4)) * s;
    ctx.globalAlpha = 0.96;
    ctx.fillStyle = brandColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.font = `700 ${titlePx}px ${fontCSS}`;
    ctx.fillText(branding.brandName.trim(), cx, yCursor);
    yCursor += titlePx * 1.24;
  }

  // Tagline: মনের কথা, জীবনের গল্প
  if (branding.showTagline && branding.tagline.trim()) {
    const tagPx = 19 * s;
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = '#6F5643';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.font = `500 ${tagPx}px ${fontCSS}`;
    ctx.fillText(branding.tagline.trim(), cx, yCursor);
    yCursor += tagPx * 1.45;
  }

  // Ornamental divider underneath masthead
  const divY = Math.max(182 * s, yCursor + 6 * s);
  ctx.strokeStyle = accentColor;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 1.5 * s;
  ctx.beginPath();
  ctx.moveTo(cx - 150 * s, divY);
  ctx.lineTo(cx - 18 * s, divY);
  ctx.moveTo(cx + 18 * s, divY);
  ctx.lineTo(cx + 150 * s, divY);
  ctx.stroke();

  ctx.fillStyle = accentColor;
  ctx.globalAlpha = 0.72;
  ctx.font = `400 ${16 * s}px serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('❦', cx, divY + 1 * s);

  ctx.restore();
}

// Layer 5: Bottom Cinematic Illustrated Scenery (15 Unique Hand-Painted Scenes)
export function drawLiteraryBottomScene(
  ctx: CanvasRenderingContext2D,
  metrics: LiteraryZoneMetrics,
  type: TemplateDecorationType,
  bgColor = '#F5F1EB'
): void {
  const { sceneX: x0, sceneY: y0, sceneW: sw, sceneH: sh } = metrics;
  const u = sw / 1000; // normalized horizontal unit
  const v = sh / 360;  // normalized vertical unit

  const px = (nx: number) => x0 + nx * u;
  const py = (ny: number) => y0 + ny * v;

  ctx.save();
  ctx.beginPath();
  ctx.rect(x0, y0, sw, sh);
  ctx.clip();

  switch (type) {
    // 01. নিঃসঙ্গ বিকেল — Lonely person sitting beside a lake watching sunset
    case 'lit-01-nishongo-bikel': {
      // Sunset sky watercolor wash
      const sky = ctx.createLinearGradient(0, py(0), 0, py(210));
      sky.addColorStop(0, bgColor);
      sky.addColorStop(0.45, '#F2D2A9');
      sky.addColorStop(1, '#E59A54');
      ctx.fillStyle = sky;
      ctx.fillRect(x0, y0, sw, sh * 0.62);

      // Glowing sun on horizon
      drawWatercolorWash(ctx, px(580), py(195), 110 * u, 90 * v, '#FCE2A6', 0.95);
      ctx.fillStyle = '#FFF3C9';
      ctx.beginPath();
      ctx.arc(px(580), py(198), 36 * u, 0, Math.PI * 2);
      ctx.fill();

      // Distant olive hills
      ctx.fillStyle = '#8B7B5E';
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.moveTo(px(0), py(212));
      ctx.quadraticCurveTo(px(280), py(145), px(560), py(205));
      ctx.quadraticCurveTo(px(800), py(155), px(1000), py(200));
      ctx.lineTo(px(1000), py(215));
      ctx.lineTo(px(0), py(215));
      ctx.fill();
      ctx.globalAlpha = 1;

      // Tranquil lake water
      const lake = ctx.createLinearGradient(0, py(212), 0, py(360));
      lake.addColorStop(0, '#D98E54');
      lake.addColorStop(0.5, '#8B6D5C');
      lake.addColorStop(1, '#4A3F3A');
      ctx.fillStyle = lake;
      ctx.fillRect(x0, py(212), sw, sh - 212 * v);

      // Sun shimmer reflections on water
      ctx.fillStyle = '#FCE2A6';
      for (let i = 0; i < 8; i++) {
        ctx.globalAlpha = 0.55 - i * 0.05;
        const rw = (54 - i * 4) * u;
        ctx.fillRect(px(580) - rw / 2, py(222 + i * 14), rw, 4 * v);
      }
      ctx.globalAlpha = 1;

      // Left lakeside grassy bank & overhanging tree
      ctx.fillStyle = '#2B2623';
      ctx.beginPath();
      ctx.moveTo(px(0), py(270));
      ctx.quadraticCurveTo(px(190), py(250), px(340), py(285));
      ctx.lineTo(px(390), py(360));
      ctx.lineTo(px(0), py(360));
      ctx.closePath();
      ctx.fill();

      drawLushTree(ctx, px(95), py(268), 190 * v, '#2B2623', '#4F6143', '#3C4A33');
      drawSeatedPerson(ctx, px(248), py(256), 1.45 * u, '#171717', true);

      // Right reeds & birds
      ctx.strokeStyle = '#2B2623';
      ctx.lineWidth = 2.5 * u;
      for (const rx of [880, 905, 930, 955]) {
        ctx.beginPath();
        ctx.moveTo(px(rx), py(360));
        ctx.quadraticCurveTo(px(rx - 10), py(300), px(rx - 18), py(260));
        ctx.stroke();
      }
      drawBird(ctx, px(460), py(115), 11 * u, '#4A3B32', 0.65);
      drawBird(ctx, px(500), py(96), 8 * u, '#4A3B32', 0.55);
      break;
    }

    // 02. শেষ চিঠি — Vintage handwritten letter, rose, old envelope & lantern
    case 'lit-02-shesh-chithi': {
      // Soft parchment desk wash
      const wash = ctx.createLinearGradient(0, py(0), 0, py(360));
      wash.addColorStop(0, bgColor);
      wash.addColorStop(0.35, '#EAE0CF');
      wash.addColorStop(1, '#C9B396');
      ctx.fillStyle = wash;
      ctx.fillRect(x0, y0, sw, sh);

      // Old envelope tilted in background left
      ctx.save();
      ctx.translate(px(320), py(240));
      ctx.rotate(-0.14);
      ctx.fillStyle = '#DFD0B8';
      ctx.strokeStyle = '#8B735E';
      ctx.lineWidth = 2 * u;
      ctx.fillRect(-130 * u, -75 * v, 260 * u, 150 * v);
      ctx.strokeRect(-130 * u, -75 * v, 260 * u, 150 * v);
      ctx.beginPath();
      ctx.moveTo(-130 * u, -75 * v);
      ctx.lineTo(0, 12 * v);
      ctx.lineTo(130 * u, -75 * v);
      ctx.stroke();
      // Burgundy wax seal
      ctx.fillStyle = '#8B1E24';
      ctx.beginPath();
      ctx.arc(0, 12 * v, 18 * u, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Open handwritten vintage letter
      ctx.save();
      ctx.translate(px(480), py(248));
      ctx.rotate(0.05);
      ctx.fillStyle = '#FAF6EE';
      ctx.strokeStyle = '#A8947C';
      ctx.lineWidth = 2 * u;
      ctx.fillRect(-145 * u, -90 * v, 290 * u, 170 * v);
      ctx.strokeRect(-145 * u, -90 * v, 290 * u, 170 * v);
      // Faint handwritten lines
      ctx.strokeStyle = '#6F5643';
      ctx.globalAlpha = 0.45;
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.moveTo(-115 * u, (-54 + i * 22) * v);
        ctx.lineTo((95 - (i % 3) * 28) * u, (-54 + i * 22) * v);
        ctx.stroke();
      }
      ctx.restore();

      // Rose resting across letter
      drawRose(ctx, px(345), py(250), 1.9 * u, 0.9);

      // Glowing vintage lantern on right
      drawLantern(ctx, px(795), py(195), 2.3 * u, 0.72);
      break;
    }

    // 03. বৃষ্টিভেজা স্মৃতি — Rainy window, distant trees & lonely silhouette
    case 'lit-03-brishtibheja-smriti': {
      const mist = ctx.createLinearGradient(0, py(0), 0, py(360));
      mist.addColorStop(0, bgColor);
      mist.addColorStop(0.3, '#CBD5DB');
      mist.addColorStop(1, '#5D6E7A');
      ctx.fillStyle = mist;
      ctx.fillRect(x0, y0, sw, sh);

      // Distant foggy trees seen outside
      drawLushTree(ctx, px(340), py(320), 160 * v, '#5B696E', '#6D7F7A', '#566963');
      drawLushTree(ctx, px(480), py(325), 140 * v, '#5B696E', '#7B8D86', '#61736D');
      drawLushTree(ctx, px(640), py(320), 170 * v, '#4E5B61', '#5D6F6A', '#4B5B56');

      // Window frame & panes
      ctx.strokeStyle = '#3B2F28';
      ctx.fillStyle = '#2B221D';
      ctx.fillRect(px(140), py(325), 720 * u, 35 * v); // windowsill
      ctx.lineWidth = 10 * u;
      ctx.strokeRect(px(180), py(55), 640 * u, 272 * v);
      ctx.lineWidth = 5 * u;
      ctx.beginPath();
      ctx.moveTo(px(500), py(55));
      ctx.lineTo(px(500), py(325));
      ctx.moveTo(px(180), py(185));
      ctx.lineTo(px(820), py(185));
      ctx.stroke();

      // Rain streaks across window glass
      ctx.strokeStyle = '#FFFFFF';
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 1.6 * u;
      for (let i = 0; i < 36; i++) {
        const rx = 200 + ((i * 73) % 600);
        const ry = 65 + ((i * 59) % 210);
        ctx.beginPath();
        ctx.moveTo(px(rx), py(ry));
        ctx.lineTo(px(rx - 14), py(ry + 32));
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // Lonely person silhouette standing inside looking out
      drawStandingPerson(ctx, px(700), py(348), 2.3 * u, '#171717');
      break;
    }

    // 04. চাঁদের অপেক্ষা — Moonlit lake, birds & person waiting under a tree
    case 'lit-04-chander-opekkha': {
      const night = ctx.createLinearGradient(0, py(0), 0, py(215));
      night.addColorStop(0, bgColor);
      night.addColorStop(0.32, '#4A5B6E');
      night.addColorStop(1, '#1D2C3F');
      ctx.fillStyle = night;
      ctx.fillRect(x0, y0, sw, sh * 0.62);

      // Glowing full moon & halo
      drawWatercolorWash(ctx, px(360), py(125), 110 * u, 110 * v, '#F5EBD6', 0.48);
      ctx.fillStyle = '#FAF3E3';
      ctx.beginPath();
      ctx.arc(px(360), py(125), 34 * u, 0, Math.PI * 2);
      ctx.fill();

      // Moonlit lake
      const lake = ctx.createLinearGradient(0, py(215), 0, py(360));
      lake.addColorStop(0, '#2B3E52');
      lake.addColorStop(1, '#141D28');
      ctx.fillStyle = lake;
      ctx.fillRect(x0, py(215), sw, sh - 215 * v);

      // Moon shimmer on water
      ctx.fillStyle = '#FAF3E3';
      for (let i = 0; i < 7; i++) {
        ctx.globalAlpha = 0.5 - i * 0.05;
        const rw = (46 - i * 4) * u;
        ctx.fillRect(px(360) - rw / 2, py(226 + i * 16), rw, 3.5 * v);
      }
      ctx.globalAlpha = 1;

      // Right shoreline & tree with person waiting underneath
      ctx.fillStyle = '#14181D';
      ctx.beginPath();
      ctx.moveTo(px(580), py(360));
      ctx.quadraticCurveTo(px(720), py(270), px(1000), py(285));
      ctx.lineTo(px(1000), py(360));
      ctx.closePath();
      ctx.fill();

      drawLushTree(ctx, px(835), py(288), 235 * v, '#171717', '#2E3B33', '#222D27');
      drawStandingPerson(ctx, px(745), py(298), 1.45 * u, '#171717');

      drawBird(ctx, px(445), py(108), 11 * u, '#FAF3E3', 0.72);
      drawBird(ctx, px(485), py(92), 8 * u, '#FAF3E3', 0.6);
      drawBird(ctx, px(285), py(135), 9 * u, '#FAF3E3', 0.55);
      break;
    }

    // 05. অস্তগামী গল্প — Sunset river, small boat & cinematic landscape
    case 'lit-05-ostogami-golpo': {
      const sky = ctx.createLinearGradient(0, py(0), 0, py(205));
      sky.addColorStop(0, bgColor);
      sky.addColorStop(0.38, '#F0BE86');
      sky.addColorStop(1, '#D9783B');
      ctx.fillStyle = sky;
      ctx.fillRect(x0, y0, sw, sh * 0.6);

      drawWatercolorWash(ctx, px(500), py(185), 115 * u, 95 * v, '#FFE4A3', 0.9);
      ctx.fillStyle = '#FFF0C2';
      ctx.beginPath();
      ctx.arc(px(500), py(190), 34 * u, 0, Math.PI * 2);
      ctx.fill();

      // Distant olive treeline bank
      ctx.fillStyle = '#4F6143';
      ctx.globalAlpha = 0.75;
      ctx.beginPath();
      ctx.moveTo(px(0), py(205));
      for (let i = 0; i <= 10; i++) {
        ctx.lineTo(px(i * 100), py(188 + (i % 2 === 0 ? -10 : 6)));
      }
      ctx.lineTo(px(1000), py(205));
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;

      // Sunset river
      const river = ctx.createLinearGradient(0, py(205), 0, py(360));
      river.addColorStop(0, '#E59A54');
      river.addColorStop(0.6, '#A65B3D');
      river.addColorStop(1, '#4A2F28');
      ctx.fillStyle = river;
      ctx.fillRect(x0, py(205), sw, sh - 205 * v);

      // Small Bengali country boat (নৌকা) with oarsman
      ctx.save();
      ctx.translate(px(490), py(268));
      ctx.fillStyle = '#1C1613';
      ctx.beginPath();
      ctx.moveTo(-72 * u, 0);
      ctx.quadraticCurveTo(0, 24 * v, 72 * u, 0);
      ctx.quadraticCurveTo(54 * u, 16 * v, 0, 16 * v);
      ctx.quadraticCurveTo(-54 * u, 16 * v, -72 * u, 0);
      ctx.fill();
      // Chhoi (bamboo roof) & silhouette sailor
      ctx.beginPath();
      ctx.arc(-8 * u, -2 * v, 20 * u, Math.PI, 0);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(34 * u, -22 * v, 5.5 * u, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(30 * u, -16 * v, 8 * u, 18 * v);
      ctx.strokeStyle = '#1C1613';
      ctx.lineWidth = 2.5 * u;
      ctx.beginPath();
      ctx.moveTo(32 * u, -8 * v);
      ctx.lineTo(54 * u, 20 * v);
      ctx.stroke();
      ctx.restore();

      // Foreground riverbank reeds
      ctx.strokeStyle = '#2B211C';
      ctx.lineWidth = 2.4 * u;
      for (const rx of [40, 62, 85, 920, 945, 965]) {
        ctx.beginPath();
        ctx.moveTo(px(rx), py(360));
        ctx.quadraticCurveTo(px(rx + (rx < 500 ? 12 : -12)), py(285), px(rx + (rx < 500 ? 22 : -22)), py(235));
        ctx.stroke();
      }
      drawBird(ctx, px(370), py(112), 11 * u, '#4A3B32', 0.65);
      drawBird(ctx, px(410), py(96), 8 * u, '#4A3B32', 0.55);
      break;
    }

    // 06. অপ্রকাশিত অধ্যায় — Open vintage book, feather, old paper & tree branches
    case 'lit-06-oprokashito-odhyay': {
      const wash = ctx.createLinearGradient(0, py(0), 0, py(360));
      wash.addColorStop(0, bgColor);
      wash.addColorStop(0.4, '#ECE2D0');
      wash.addColorStop(1, '#C5AF90');
      ctx.fillStyle = wash;
      ctx.fillRect(x0, y0, sw, sh);

      // Olive branches framing sides
      ctx.strokeStyle = '#4F6143';
      ctx.lineWidth = 2.4 * u;
      ctx.beginPath();
      ctx.moveTo(px(40), py(340));
      ctx.quadraticCurveTo(px(120), py(230), px(215), py(165));
      ctx.stroke();
      for (const [lx, ly, ang] of [[95, 275, -0.6], [135, 232, 0.5], [175, 198, -0.5]] as const) {
        drawLeaf(ctx, px(lx), py(ly), ang, 26 * u, '#4F6143', 0.85);
      }

      // Open vintage book in center
      ctx.save();
      ctx.translate(px(500), py(250));
      // Leather cover base
      ctx.fillStyle = '#5C3A28';
      ctx.fillRect(-195 * u, -62 * v, 390 * u, 134 * v);
      // Left & right curved cream pages
      ctx.fillStyle = '#FAF5EA';
      ctx.strokeStyle = '#8B735E';
      ctx.lineWidth = 2 * u;
      ctx.beginPath();
      ctx.moveTo(0, -68 * v);
      ctx.quadraticCurveTo(-95 * u, -86 * v, -184 * u, -62 * v);
      ctx.lineTo(-184 * u, 60 * v);
      ctx.quadraticCurveTo(-95 * u, 42 * v, 0, 66 * v);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, -68 * v);
      ctx.quadraticCurveTo(95 * u, -86 * v, 184 * u, -62 * v);
      ctx.lineTo(184 * u, 60 * v);
      ctx.quadraticCurveTo(95 * u, 42 * v, 0, 66 * v);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Page text lines
      ctx.strokeStyle = '#8B735E';
      ctx.globalAlpha = 0.45;
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(-155 * u, (-38 + i * 18) * v);
        ctx.lineTo(-26 * u, (-38 + i * 18) * v);
        ctx.moveTo(26 * u, (-38 + i * 18) * v);
        ctx.lineTo(155 * u, (-38 + i * 18) * v);
        ctx.stroke();
      }
      // Burgundy ribbon bookmark
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = '#8B1E24';
      ctx.beginPath();
      ctx.moveTo(-6 * u, 52 * v);
      ctx.lineTo(8 * u, 52 * v);
      ctx.lineTo(8 * u, 102 * v);
      ctx.lineTo(1 * u, 92 * v);
      ctx.lineTo(-6 * u, 102 * v);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Inkwell & Feather quill on right
      ctx.fillStyle = '#2B221D';
      ctx.fillRect(px(745), py(270), 38 * u, 36 * v);
      ctx.fillRect(px(753), py(258), 22 * u, 14 * v);
      ctx.save();
      ctx.translate(px(766), py(264));
      ctx.rotate(0.45);
      ctx.fillStyle = '#F5F1EB';
      ctx.strokeStyle = '#6F5643';
      ctx.lineWidth = 2 * u;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-18 * u, -68 * v, 6 * u, -135 * v);
      ctx.quadraticCurveTo(26 * u, -68 * v, 0, 0);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      break;
    }

    // 07. হারানো মানুষ — Lonely person walking along an empty countryside road
    case 'lit-07-harano-manush': {
      const sky = ctx.createLinearGradient(0, py(0), 0, py(195));
      sky.addColorStop(0, bgColor);
      sky.addColorStop(0.45, '#EED0A7');
      sky.addColorStop(1, '#D98F4E');
      ctx.fillStyle = sky;
      ctx.fillRect(x0, y0, sw, sh * 0.56);

      drawWatercolorWash(ctx, px(500), py(185), 95 * u, 75 * v, '#FFF2CC', 0.85);

      // Countryside meadow
      ctx.fillStyle = '#6B7B54';
      ctx.fillRect(x0, py(195), sw, sh - 195 * v);

      // Perspective winding countryside dirt road
      ctx.fillStyle = '#C9AF89';
      ctx.beginPath();
      ctx.moveTo(px(475), py(195));
      ctx.lineTo(px(525), py(195));
      ctx.quadraticCurveTo(px(560), py(265), px(690), py(360));
      ctx.lineTo(px(310), py(360));
      ctx.quadraticCurveTo(px(440), py(265), px(475), py(195));
      ctx.closePath();
      ctx.fill();

      // Countryside trees lining both sides
      drawLushTree(ctx, px(240), py(235), 145 * v, '#4A3B32', '#4F6143', '#3E4F34');
      drawLushTree(ctx, px(120), py(270), 175 * v, '#3D3028', '#4F6143', '#36452D');
      drawLushTree(ctx, px(770), py(240), 150 * v, '#4A3B32', '#5A6D4A', '#445437');
      drawLushTree(ctx, px(885), py(285), 185 * v, '#3D3028', '#4F6143', '#36452D');

      // Lonely walking person silhouette + soft shadow
      ctx.fillStyle = 'rgba(23, 23, 23, 0.22)';
      ctx.beginPath();
      ctx.ellipse(px(480), py(294), 22 * u, 5 * v, -0.2, 0, Math.PI * 2);
      ctx.fill();
      drawStandingPerson(ctx, px(500), py(292), 1.35 * u, '#171717');

      drawBird(ctx, px(610), py(104), 10 * u, '#4A3B32', 0.6);
      drawBird(ctx, px(648), py(88), 8 * u, '#4A3B32', 0.5);
      break;
    }

    // 08. মায়ার শহর — Vintage street lanterns, flowers & emotional evening scene
    case 'lit-08-mayar-shohor': {
      const dusk = ctx.createLinearGradient(0, py(0), 0, py(260));
      dusk.addColorStop(0, bgColor);
      dusk.addColorStop(0.35, '#C8A598');
      dusk.addColorStop(0.75, '#594246');
      dusk.addColorStop(1, '#2D2126');
      ctx.fillStyle = dusk;
      ctx.fillRect(x0, y0, sw, sh);

      // Distant old city roofline silhouettes
      ctx.fillStyle = '#241A1F';
      ctx.beginPath();
      ctx.moveTo(px(0), py(360));
      ctx.lineTo(px(0), py(235));
      ctx.lineTo(px(140), py(235));
      ctx.lineTo(px(170), py(205));
      ctx.lineTo(px(230), py(205));
      ctx.lineTo(px(260), py(245));
      ctx.lineTo(px(450), py(245));
      ctx.lineTo(px(490), py(215));
      ctx.lineTo(px(590), py(215));
      ctx.lineTo(px(620), py(250));
      ctx.lineTo(px(850), py(250));
      ctx.lineTo(px(890), py(210));
      ctx.lineTo(px(1000), py(220));
      ctx.lineTo(px(1000), py(360));
      ctx.closePath();
      ctx.fill();

      // Streetlamp post left & right
      ctx.fillStyle = '#171717';
      ctx.fillRect(px(210), py(140), 10 * u, 220 * v);
      drawLantern(ctx, px(215), py(110), 1.85 * u, 0.78);
      ctx.fillRect(px(780), py(185), 8 * u, 175 * v);
      drawLantern(ctx, px(784), py(160), 1.45 * u, 0.68);

      // Evening wildflowers in foreground
      ctx.fillStyle = '#1E2820';
      ctx.fillRect(x0, py(318), sw, 45 * v);
      for (const [fx, fy, fc] of [
        [100, 310, '#8B1E24'],
        [145, 322, '#F5E6DC'],
        [340, 315, '#8B1E24'],
        [385, 325, '#E59A54'],
        [635, 318, '#8B1E24'],
        [690, 324, '#F5E6DC'],
        [875, 312, '#8B1E24'],
      ] as const) {
        ctx.fillStyle = fc;
        ctx.beginPath();
        ctx.arc(px(fx), py(fy), 8 * u, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    // 09. শেষ বিকেলের আলো — Orange sunset, lake reflection & distant forest
    case 'lit-09-shesh-bikeler-alo': {
      const sky = ctx.createLinearGradient(0, py(0), 0, py(195));
      sky.addColorStop(0, bgColor);
      sky.addColorStop(0.32, '#F4C185');
      sky.addColorStop(1, '#D96B27');
      ctx.fillStyle = sky;
      ctx.fillRect(x0, y0, sw, sh * 0.58);

      // Bold orange sun
      drawWatercolorWash(ctx, px(500), py(175), 140 * u, 110 * v, '#FFE49E', 0.9);
      ctx.fillStyle = '#FFF0BA';
      ctx.beginPath();
      ctx.arc(px(500), py(180), 48 * u, 0, Math.PI * 2);
      ctx.fill();

      // Distant pine/olive forest silhouette
      ctx.fillStyle = '#33241D';
      ctx.beginPath();
      ctx.moveTo(px(0), py(205));
      for (let i = 0; i <= 40; i++) {
        const tx = i * 25;
        const th = 18 + ((i * 19) % 28);
        ctx.lineTo(px(tx), py(205 - th));
        ctx.lineTo(px(tx + 12), py(205));
      }
      ctx.lineTo(px(1000), py(205));
      ctx.closePath();
      ctx.fill();

      // Mirror-like lake
      const lake = ctx.createLinearGradient(0, py(205), 0, py(360));
      lake.addColorStop(0, '#E07D38');
      lake.addColorStop(0.55, '#9E4528');
      lake.addColorStop(1, '#3B1E1B');
      ctx.fillStyle = lake;
      ctx.fillRect(x0, py(205), sw, sh - 205 * v);

      // Luminous water reflection column
      ctx.fillStyle = '#FFE8A8';
      for (let i = 0; i < 10; i++) {
        ctx.globalAlpha = 0.65 - i * 0.055;
        const rw = (88 - i * 6) * u;
        ctx.fillRect(px(500) - rw / 2, py(214 + i * 13), rw, 5 * v);
      }
      ctx.globalAlpha = 1;
      break;
    }

    // 10. অভিমানের জানালা — Old window with rain, candle & lonely atmosphere
    case 'lit-10-obhimaner-janala': {
      const wash = ctx.createLinearGradient(0, py(0), 0, py(360));
      wash.addColorStop(0, bgColor);
      wash.addColorStop(0.32, '#B6C3CC');
      wash.addColorStop(1, '#364552');
      ctx.fillStyle = wash;
      ctx.fillRect(x0, y0, sw, sh);

      // Rain streaks outside
      ctx.strokeStyle = '#E8F0F5';
      ctx.globalAlpha = 0.42;
      ctx.lineWidth = 1.6 * u;
      for (let i = 0; i < 38; i++) {
        const rx = 180 + ((i * 71) % 640);
        const ry = 40 + ((i * 47) % 240);
        ctx.beginPath();
        ctx.moveTo(px(rx), py(ry));
        ctx.lineTo(px(rx - 12), py(ry + 32));
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // Old wooden open window shutters & sill
      ctx.fillStyle = '#3B281E';
      ctx.fillRect(px(130), py(318), 740 * u, 42 * v);
      ctx.strokeStyle = '#4A3327';
      ctx.lineWidth = 14 * u;
      ctx.strokeRect(px(190), py(48), 620 * u, 270 * v);
      ctx.lineWidth = 5 * u;
      ctx.beginPath();
      ctx.moveTo(px(500), py(48));
      ctx.lineTo(px(500), py(318));
      ctx.stroke();

      // Warm flickering candle on windowsill
      drawWatercolorWash(ctx, px(360), py(215), 95 * u, 85 * v, '#F7BE56', 0.7);
      ctx.fillStyle = '#FAF2DE';
      ctx.fillRect(px(347), py(235), 26 * u, 83 * v);
      ctx.fillStyle = '#F7C95E';
      ctx.beginPath();
      ctx.ellipse(px(360), py(218), 7 * u, 16 * v, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFF9E6';
      ctx.beginPath();
      ctx.ellipse(px(360), py(222), 3.5 * u, 9 * v, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    // 11. স্মৃতির বাগান — Vintage garden, falling leaves, flowers & peaceful setting
    case 'lit-11-smritir-bagan': {
      const sky = ctx.createLinearGradient(0, py(0), 0, py(360));
      sky.addColorStop(0, bgColor);
      sky.addColorStop(0.4, '#E7E4D3');
      sky.addColorStop(1, '#B3BE9D');
      ctx.fillStyle = sky;
      ctx.fillRect(x0, y0, sw, sh);

      // Soft stone garden arch in background
      ctx.strokeStyle = '#8B7B6B';
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 18 * u;
      ctx.beginPath();
      ctx.arc(px(500), py(240), 150 * u, Math.PI, 0);
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Lush garden greenery left & right
      drawLushTree(ctx, px(130), py(335), 220 * v, '#5C4636', '#4F6143', '#6B7B54');
      drawLushTree(ctx, px(870), py(335), 210 * v, '#5C4636', '#6B7B54', '#4F6143');

      // Foreground blooming garden roses & flowers
      ctx.fillStyle = '#4F6143';
      ctx.beginPath();
      ctx.ellipse(px(500), py(350), 520 * u, 48 * v, 0, 0, Math.PI * 2);
      ctx.fill();

      for (const [fx, fy] of [[240, 290], [340, 310], [660, 305], [760, 288]] as const) {
        drawRose(ctx, px(fx), py(fy), 1.15 * u, -0.2);
      }

      // Falling autumn leaves drifting gently
      for (const [lx, ly, ang, col] of [
        [360, 120, 0.5, '#D9783B'],
        [440, 175, -0.4, '#8B1E24'],
        [560, 130, 0.8, '#D9783B'],
        [635, 195, -0.6, '#8B735E'],
        [490, 225, 0.3, '#D9783B'],
      ] as const) {
        drawLeaf(ctx, px(lx), py(ly), ang, 20 * u, col, 0.8);
      }
      break;
    }

    // 12. অপেক্ষার প্রহর — Person sitting on a bench under a large tree
    case 'lit-12-opekkhar-prohor': {
      const wash = ctx.createLinearGradient(0, py(0), 0, py(260));
      wash.addColorStop(0, bgColor);
      wash.addColorStop(0.5, '#F2DEC2');
      wash.addColorStop(1, '#C9B38C');
      ctx.fillStyle = wash;
      ctx.fillRect(x0, y0, sw, sh);

      // Soft ground hill
      ctx.fillStyle = '#6B7B54';
      ctx.beginPath();
      ctx.moveTo(px(0), py(310));
      ctx.quadraticCurveTo(px(500), py(270), px(1000), py(315));
      ctx.lineTo(px(1000), py(360));
      ctx.lineTo(px(0), py(360));
      ctx.closePath();
      ctx.fill();

      // Large shade tree on left overarching bench
      drawLushTree(ctx, px(280), py(300), 270 * v, '#3B2C23', '#4F6143', '#3E4F34');

      // Vintage park bench under the tree
      ctx.fillStyle = '#3B281E';
      ctx.fillRect(px(450), py(265), 140 * u, 9 * v); // backrest
      ctx.fillRect(px(442), py(284), 156 * u, 9 * v); // seat
      ctx.fillRect(px(455), py(293), 9 * u, 32 * v);  // left leg
      ctx.fillRect(px(576), py(293), 9 * u, 32 * v);  // right leg

      // Person sitting quietly waiting on bench
      drawSeatedPerson(ctx, px(512), py(282), 1.45 * u, '#171717', true);

      drawBird(ctx, px(740), py(145), 10 * u, '#4A3B32', 0.6);
      drawBird(ctx, px(780), py(125), 8 * u, '#4A3B32', 0.5);
      break;
    }

    // 13. নীরব রাত — Dark blue night sky, moon, birds & warm lantern
    case 'lit-13-nirob-rat': {
      const night = ctx.createLinearGradient(0, py(0), 0, py(360));
      night.addColorStop(0, bgColor);
      night.addColorStop(0.28, '#283B54');
      night.addColorStop(0.7, '#152236');
      night.addColorStop(1, '#0D1522');
      ctx.fillStyle = night;
      ctx.fillRect(x0, y0, sw, sh);

      // Stars
      ctx.fillStyle = '#FAF3E0';
      for (const [sx, sy, sr] of [
        [180, 120, 2.6], [270, 95, 2], [410, 145, 2.2],
        [560, 105, 2.8], [720, 140, 2], [860, 110, 2.5],
      ] as const) {
        ctx.globalAlpha = 0.78;
        ctx.beginPath();
        ctx.arc(px(sx), py(sy), sr * u, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Glowing crescent moon
      drawWatercolorWash(ctx, px(280), py(140), 85 * u, 85 * v, '#FAF0CA', 0.32);
      ctx.fillStyle = '#FAF0CA';
      ctx.beginPath();
      ctx.arc(px(280), py(140), 32 * u, 0.35 * Math.PI, 1.75 * Math.PI, false);
      ctx.bezierCurveTo(px(276), py(120), px(276), py(160), px(280) + 32 * u * Math.cos(0.35 * Math.PI), py(140) + 32 * v * Math.sin(0.35 * Math.PI));
      ctx.closePath();
      ctx.fill();

      // Silhouette hills & lantern hanging on right post
      ctx.fillStyle = '#0A101A';
      ctx.beginPath();
      ctx.moveTo(px(0), py(305));
      ctx.quadraticCurveTo(px(300), py(270), px(620), py(305));
      ctx.quadraticCurveTo(px(820), py(280), px(1000), py(300));
      ctx.lineTo(px(1000), py(360));
      ctx.lineTo(px(0), py(360));
      ctx.closePath();
      ctx.fill();

      // Hanging lantern arm on right
      ctx.strokeStyle = '#0A101A';
      ctx.lineWidth = 6 * u;
      ctx.beginPath();
      ctx.moveTo(px(800), py(360));
      ctx.lineTo(px(800), py(165));
      ctx.lineTo(px(740), py(165));
      ctx.stroke();
      drawLantern(ctx, px(740), py(175), 1.9 * u, 0.88);

      drawBird(ctx, px(360), py(130), 10 * u, '#FAF0CA', 0.72);
      drawBird(ctx, px(398), py(114), 8 * u, '#FAF0CA', 0.6);
      break;
    }

    // 14. অসমাপ্ত ভালোবাসা — Two distant silhouettes, rose petals & old letter
    case 'lit-14-oshomapto-bhalobasha': {
      const sky = ctx.createLinearGradient(0, py(0), 0, py(260));
      sky.addColorStop(0, bgColor);
      sky.addColorStop(0.45, '#EBD3CC');
      sky.addColorStop(1, '#C99A91');
      ctx.fillStyle = sky;
      ctx.fillRect(x0, y0, sw, sh);

      drawWatercolorWash(ctx, px(500), py(205), 140 * u, 90 * v, '#F7DFD4', 0.75);

      // Quiet horizon ridge with two distant silhouettes apart
      ctx.fillStyle = '#3B2828';
      ctx.beginPath();
      ctx.moveTo(px(0), py(275));
      ctx.quadraticCurveTo(px(500), py(252), px(1000), py(275));
      ctx.lineTo(px(1000), py(360));
      ctx.lineTo(px(0), py(360));
      ctx.closePath();
      ctx.fill();

      drawStandingPerson(ctx, px(340), py(262), 1.35 * u, '#171717');
      drawStandingPerson(ctx, px(660), py(262), 1.35 * u, '#171717');

      // Old letter in foreground bottom-left
      ctx.save();
      ctx.translate(px(210), py(318));
      ctx.rotate(-0.12);
      ctx.fillStyle = '#FAF4E8';
      ctx.fillRect(-55 * u, -30 * v, 110 * u, 60 * v);
      ctx.fillStyle = '#8B1E24';
      ctx.beginPath();
      ctx.arc(0, 0, 9 * u, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Drifting crimson rose petals
      ctx.fillStyle = '#8B1E24';
      for (const [rx, ry, ang] of [
        [440, 295, 0.4], [500, 315, -0.5], [555, 292, 0.8],
        [475, 235, -0.3], [535, 200, 0.6], [760, 310, 0.2],
      ] as const) {
        ctx.save();
        ctx.translate(px(rx), py(ry));
        ctx.rotate(ang);
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.ellipse(0, 0, 9 * u, 5 * v, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      break;
    }

    // 15. জীবনের গল্প — Vintage illustrated countryside, old books, trees & sunset
    case 'lit-15-jiboner-golpo': {
      const sky = ctx.createLinearGradient(0, py(0), 0, py(205));
      sky.addColorStop(0, bgColor);
      sky.addColorStop(0.4, '#F2CFA0');
      sky.addColorStop(1, '#DF8B48');
      ctx.fillStyle = sky;
      ctx.fillRect(x0, y0, sw, sh * 0.58);

      drawWatercolorWash(ctx, px(540), py(195), 110 * u, 85 * v, '#FFF2C6', 0.9);
      ctx.fillStyle = '#FFF5D6';
      ctx.beginPath();
      ctx.arc(px(540), py(195), 32 * u, 0, Math.PI * 2);
      ctx.fill();

      // Rolling countryside hills
      ctx.fillStyle = '#6B7B54';
      ctx.beginPath();
      ctx.moveTo(px(0), py(218));
      ctx.quadraticCurveTo(px(280), py(185), px(580), py(222));
      ctx.quadraticCurveTo(px(800), py(195), px(1000), py(215));
      ctx.lineTo(px(1000), py(360));
      ctx.lineTo(px(0), py(360));
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#4F6143';
      ctx.beginPath();
      ctx.moveTo(px(0), py(270));
      ctx.quadraticCurveTo(px(420), py(245), px(1000), py(280));
      ctx.lineTo(px(1000), py(360));
      ctx.lineTo(px(0), py(360));
      ctx.closePath();
      ctx.fill();

      // Trees on right hillside
      drawLushTree(ctx, px(790), py(275), 165 * v, '#3B281E', '#4F6143', '#36452D');
      drawLushTree(ctx, px(900), py(295), 145 * v, '#3B281E', '#6B7B54', '#4F6143');

      // Stacked vintage leather-bound books in foreground-left
      const drawBookSpine = (bx: number, by: number, bw: number, bh: number, col: string) => {
        ctx.fillStyle = col;
        ctx.fillRect(bx, by, bw, bh);
        ctx.fillStyle = '#F5EAD6';
        ctx.fillRect(bx + 8 * u, by + 4 * v, bw - 16 * u, bh - 8 * v);
        ctx.fillStyle = col;
        ctx.fillRect(bx, by, bw, 5 * v);
        ctx.fillRect(bx, by + bh - 5 * v, bw, 5 * v);
      };
      drawBookSpine(px(110), py(298), 185 * u, 30 * v, '#8B1E24');
      drawBookSpine(px(122), py(268), 162 * u, 28 * v, '#5C3D2E');
      drawBookSpine(px(138), py(242), 132 * u, 25 * v, '#3D4D34');

      drawBird(ctx, px(445), py(118), 10 * u, '#4A3B32', 0.65);
      drawBird(ctx, px(482), py(104), 8 * u, '#4A3B32', 0.55);
      break;
    }
  }

  // Soft top cream mist gradient so the scene emerges organically from the parchment writing area
  const topFade = ctx.createLinearGradient(0, y0, 0, y0 + sh * 0.22);
  topFade.addColorStop(0, bgColor);
  topFade.addColorStop(1, 'rgba(245, 241, 235, 0)');
  ctx.fillStyle = topFade;
  ctx.fillRect(x0, y0, sw, sh * 0.22);

  ctx.restore();
}
