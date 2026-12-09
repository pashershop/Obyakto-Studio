import { TemplateDecorationType } from '@/types/studio';

/**
 * Draws the unique architectural/editorial SVG-grade vector artwork for each
 * of the 18 templates directly onto a Canvas 2D context at any resolution.
 */
export function drawTemplateDecoration(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  type: TemplateDecorationType,
  primary: string,
  accent: string
): void {
  const s = w / 1080; // scale relative to 1080px reference width
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  switch (type) {
    case 'minimal-rule': {
      // Top editorial hairline + subtle left accent bar
      ctx.strokeStyle = primary;
      ctx.globalAlpha = 0.25;
      ctx.lineWidth = 2 * s;
      ctx.beginPath();
      ctx.moveTo(96 * s, 96 * s);
      ctx.lineTo(w - 96 * s, 96 * s);
      ctx.stroke();

      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.9;
      ctx.fillRect(96 * s, 94 * s, 96 * s, 5 * s);
      break;
    }

    case 'cream-quill-border': {
      // Classic double inset border + top feather quill emblem
      ctx.strokeStyle = primary;
      ctx.globalAlpha = 0.28;
      ctx.lineWidth = 2 * s;
      ctx.strokeRect(48 * s, 48 * s, w - 96 * s, h - 96 * s);

      ctx.strokeStyle = accent;
      ctx.globalAlpha = 0.4;
      ctx.lineWidth = 1.5 * s;
      ctx.strokeRect(62 * s, 62 * s, w - 124 * s, h - 124 * s);

      // Top center diamond + small lines
      ctx.globalAlpha = 0.65;
      ctx.beginPath();
      ctx.moveTo(w / 2 - 90 * s, 112 * s);
      ctx.lineTo(w / 2 - 18 * s, 112 * s);
      ctx.moveTo(w / 2 + 18 * s, 112 * s);
      ctx.lineTo(w / 2 + 90 * s, 112 * s);
      ctx.stroke();

      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.moveTo(w / 2, 102 * s);
      ctx.lineTo(w / 2 + 10 * s, 112 * s);
      ctx.lineTo(w / 2, 122 * s);
      ctx.lineTo(w / 2 - 10 * s, 112 * s);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'deep-red-rose-crest': {
      // Thin inner ivory frame + delicate minimalist rose/crest arc at top
      ctx.strokeStyle = primary;
      ctx.globalAlpha = 0.25;
      ctx.lineWidth = 2 * s;
      ctx.strokeRect(56 * s, 56 * s, w - 112 * s, h - 112 * s);

      // Top delicate double ring emblem
      const cx = w / 2;
      const cy = 128 * s;
      ctx.globalAlpha = 0.7;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2 * s;
      ctx.beginPath();
      ctx.arc(cx, cy, 24 * s, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, 12 * s, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(cx - 120 * s, cy);
      ctx.lineTo(cx - 34 * s, cy);
      ctx.moveTo(cx + 34 * s, cy);
      ctx.lineTo(cx + 120 * s, cy);
      ctx.stroke();
      break;
    }

    case 'monochrome-editorial-split': {
      // Bold high-contrast Swiss vertical stripe & corner square mark
      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.9;
      ctx.fillRect(72 * s, 72 * s, 10 * s, 76 * s);

      ctx.strokeStyle = primary;
      ctx.globalAlpha = 0.22;
      ctx.lineWidth = 2 * s;
      ctx.beginPath();
      ctx.moveTo(72 * s, h - 132 * s);
      ctx.lineTo(w - 72 * s, h - 132 * s);
      ctx.stroke();
      break;
    }

    case 'sunset-horizon-silhouette': {
      // Layered atmospheric dusk horizon + setting sun disc + flying birds
      const horizonY = h * 0.78;
      // Soft dusk band
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, 'rgba(28, 20, 22, 0.2)');
      grad.addColorStop(0.65, 'rgba(139, 52, 42, 0.22)');
      grad.addColorStop(1, 'rgba(20, 14, 15, 0.75)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Setting sun
      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.arc(w * 0.5, horizonY - 26 * s, 88 * s, 0, Math.PI * 2);
      ctx.fill();

      // Distant hills silhouette
      ctx.fillStyle = '#181112';
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, horizonY);
      ctx.quadraticCurveTo(w * 0.25, horizonY - 46 * s, w * 0.52, horizonY + 8 * s);
      ctx.quadraticCurveTo(w * 0.8, horizonY + 42 * s, w, horizonY - 18 * s);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      // Tiny silhouette birds
      ctx.strokeStyle = primary;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 2.5 * s;
      const drawBird = (bx: number, by: number, bw: number) => {
        ctx.beginPath();
        ctx.moveTo(bx - bw, by + bw * 0.35);
        ctx.quadraticCurveTo(bx - bw * 0.4, by - bw * 0.2, bx, by + bw * 0.1);
        ctx.quadraticCurveTo(bx + bw * 0.4, by - bw * 0.2, bx + bw, by + bw * 0.35);
        ctx.stroke();
      };
      drawBird(w * 0.68, horizonY - 115 * s, 14 * s);
      drawBird(w * 0.76, horizonY - 140 * s, 10 * s);
      break;
    }

    case 'rose-corner-botanical': {
      // Soft corner botanical arcs and delicate petal dots
      ctx.strokeStyle = accent;
      ctx.globalAlpha = 0.32;
      ctx.lineWidth = 2.5 * s;
      ctx.strokeRect(52 * s, 52 * s, w - 104 * s, h - 104 * s);

      // Top-left & bottom-right botanical corner flourishes
      const drawCorner = (x: number, y: number, sx: number, sy: number) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(sx, sy);
        ctx.strokeStyle = accent;
        ctx.globalAlpha = 0.55;
        ctx.lineWidth = 2.5 * s;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(45 * s, 8 * s, 86 * s, 0);
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(8 * s, 45 * s, 0, 86 * s);
        ctx.stroke();

        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.ellipse(26 * s, 18 * s, 9 * s, 4.5 * s, -0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(18 * s, 26 * s, 4.5 * s, 9 * s, -0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      };
      drawCorner(66 * s, 66 * s, 1, 1);
      drawCorner(w - 66 * s, h - 66 * s, -1, -1);
      break;
    }

    case 'rainy-window-panes': {
      // Subtle window pane lines + diagonal rain streaks & droplets
      ctx.strokeStyle = primary;
      ctx.globalAlpha = 0.14;
      ctx.lineWidth = 3 * s;
      ctx.strokeRect(54 * s, 54 * s, w - 108 * s, h - 108 * s);

      ctx.lineWidth = 2 * s;
      ctx.beginPath();
      ctx.moveTo(w / 2, 54 * s);
      ctx.lineTo(w / 2, h - 54 * s);
      ctx.moveTo(54 * s, h * 0.36);
      ctx.lineTo(w - 54 * s, h * 0.36);
      ctx.stroke();

      // Gentle rain streaks
      ctx.globalAlpha = 0.18;
      ctx.lineWidth = 1.6 * s;
      const drops = [
        [140, 130, 38],
        [240, 210, 52],
        [860, 150, 44],
        [920, 290, 60],
        [180, 760, 42],
        [820, 810, 50],
        [420, 140, 32],
        [680, 180, 36],
      ];
      for (const [dx, dy, len] of drops) {
        const px = (dx / 1080) * w;
        const py = (dy / 1080) * h;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px - 8 * s, py + len * s);
        ctx.stroke();
      }
      break;
    }

    case 'lonely-streetlamp': {
      // Minimal atmospheric night path, warm streetlamp glow + silhouette bench/figure
      const floorY = h * 0.84;
      ctx.strokeStyle = primary;
      ctx.globalAlpha = 0.2;
      ctx.lineWidth = 2 * s;
      ctx.beginPath();
      ctx.moveTo(72 * s, floorY);
      ctx.lineTo(w - 72 * s, floorY);
      ctx.stroke();

      // Streetlamp pole on right
      const lx = w - 180 * s;
      ctx.strokeStyle = primary;
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 4 * s;
      ctx.beginPath();
      ctx.moveTo(lx, floorY);
      ctx.lineTo(lx, floorY - 210 * s);
      ctx.quadraticCurveTo(lx, floorY - 236 * s, lx - 28 * s, floorY - 236 * s);
      ctx.stroke();

      // Warm lamp glow
      const glow = ctx.createRadialGradient(
        lx - 28 * s,
        floorY - 224 * s,
        4 * s,
        lx - 28 * s,
        floorY - 224 * s,
        125 * s
      );
      glow.addColorStop(0, 'rgba(232, 197, 130, 0.45)');
      glow.addColorStop(1, 'rgba(232, 197, 130, 0)');
      ctx.fillStyle = glow;
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(lx - 28 * s, floorY - 224 * s, 125 * s, 0, Math.PI * 2);
      ctx.fill();

      // Tiny lone figure silhouette
      ctx.fillStyle = primary;
      ctx.globalAlpha = 0.45;
      ctx.beginPath();
      ctx.arc(lx - 68 * s, floorY - 48 * s, 9 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect(lx - 76 * s, floorY - 38 * s, 16 * s, 38 * s, 6 * s);
      ctx.fill();
      break;
    }

    case 'open-book-pages': {
      // Parchment page borders + subtle open book spine icon at top + page fold
      ctx.strokeStyle = accent;
      ctx.globalAlpha = 0.3;
      ctx.lineWidth = 2 * s;
      ctx.strokeRect(64 * s, 64 * s, w - 128 * s, h - 128 * s);

      // Top spine ornament
      const bx = w / 2;
      const by = 114 * s;
      ctx.globalAlpha = 0.65;
      ctx.strokeStyle = primary;
      ctx.lineWidth = 2.5 * s;
      ctx.beginPath();
      ctx.moveTo(bx - 36 * s, by + 10 * s);
      ctx.quadraticCurveTo(bx - 18 * s, by + 2 * s, bx, by + 14 * s);
      ctx.quadraticCurveTo(bx + 18 * s, by + 2 * s, bx + 36 * s, by + 10 * s);
      ctx.lineTo(bx + 36 * s, by - 14 * s);
      ctx.quadraticCurveTo(bx + 18 * s, by - 22 * s, bx, by - 10 * s);
      ctx.quadraticCurveTo(bx - 18 * s, by - 22 * s, bx - 36 * s, by - 14 * s);
      ctx.closePath();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(bx, by - 10 * s);
      ctx.lineTo(bx, by + 14 * s);
      ctx.stroke();
      break;
    }

    case 'vintage-letter-seal': {
      // Vintage letter frame + postage mark lines + crimson wax seal in bottom-right
      ctx.strokeStyle = primary;
      ctx.globalAlpha = 0.25;
      ctx.lineWidth = 2 * s;
      ctx.setLineDash([10 * s, 6 * s]);
      ctx.strokeRect(52 * s, 52 * s, w - 104 * s, h - 104 * s);
      ctx.setLineDash([]);

      // Wax seal circle
      const sx = w - 132 * s;
      const sy = h - 132 * s;
      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.arc(sx, sy, 34 * s, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#F5F1EB';
      ctx.globalAlpha = 0.65;
      ctx.lineWidth = 2 * s;
      ctx.beginPath();
      ctx.arc(sx, sy, 24 * s, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    case 'nature-branch': {
      // Graceful botanical branch descending from top-right corner
      ctx.save();
      ctx.strokeStyle = accent;
      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 3 * s;

      ctx.beginPath();
      ctx.moveTo(w - 40 * s, 30 * s);
      ctx.quadraticCurveTo(w - 170 * s, 90 * s, w - 260 * s, 210 * s);
      ctx.stroke();

      const drawLeaf = (lx: number, ly: number, angle: number, len: number) => {
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(angle);
        ctx.beginPath();
        ctx.ellipse(len / 2, 0, len / 2, len * 0.26, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      };
      drawLeaf(w - 120 * s, 72 * s, 2.3, 42 * s);
      drawLeaf(w - 155 * s, 94 * s, 0.8, 38 * s);
      drawLeaf(w - 196 * s, 134 * s, 2.5, 40 * s);
      drawLeaf(w - 230 * s, 174 * s, 1.1, 34 * s);
      ctx.restore();
      break;
    }

    case 'quote-card-frame': {
      // Bold editorial inner black border + giant subtle quote mark top-left
      ctx.strokeStyle = primary;
      ctx.globalAlpha = 0.88;
      ctx.lineWidth = 6 * s;
      ctx.strokeRect(56 * s, 56 * s, w - 112 * s, h - 112 * s);

      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.9;
      ctx.font = `700 ${120 * s}px "Noto Serif Bengali", Georgia, serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText('“', 96 * s, 90 * s);
      break;
    }

    case 'long-editorial-kicker': {
      // Magazine-grade top header rule & fine double bottom rule for long prose
      ctx.strokeStyle = primary;
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = 2 * s;
      ctx.beginPath();
      ctx.moveTo(88 * s, 108 * s);
      ctx.lineTo(w - 88 * s, 108 * s);
      ctx.stroke();

      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.95;
      ctx.fillRect(88 * s, 96 * s, 64 * s, 6 * s);

      ctx.strokeStyle = primary;
      ctx.globalAlpha = 0.25;
      ctx.lineWidth = 1.5 * s;
      ctx.beginPath();
      ctx.moveTo(88 * s, h - 116 * s);
      ctx.lineTo(w - 88 * s, h - 116 * s);
      ctx.stroke();
      break;
    }

    case 'royal-corner-filigree': {
      // Ornate double frame with stepped architectural corners
      const m1 = 50 * s;
      const m2 = 64 * s;
      ctx.strokeStyle = primary;
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 2.5 * s;
      ctx.strokeRect(m1, m1, w - 2 * m1, h - 2 * m1);

      ctx.strokeStyle = accent;
      ctx.globalAlpha = 0.6;
      ctx.lineWidth = 1.5 * s;
      ctx.strokeRect(m2, m2, w - 2 * m2, h - 2 * m2);

      // Corner squares
      const sq = 20 * s;
      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.7;
      for (const [cx, cy] of [
        [m1, m1],
        [w - m1 - sq, m1],
        [m1, h - m1 - sq],
        [w - m1 - sq, h - m1 - sq],
      ]) {
        ctx.strokeRect(cx, cy, sq, sq);
      }
      break;
    }

    case 'night-sky-crescent': {
      // Crescent moon & tiny stars clustered gently at top center
      const mx = w / 2;
      const my = 128 * s;
      const r = 28 * s;
      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.92;
      ctx.beginPath();
      ctx.arc(mx, my, r, 0.35 * Math.PI, 1.75 * Math.PI, false);
      ctx.bezierCurveTo(
        mx - 4 * s,
        my - 18 * s,
        mx - 4 * s,
        my + 18 * s,
        mx + r * Math.cos(0.35 * Math.PI),
        my + r * Math.sin(0.35 * Math.PI)
      );
      ctx.closePath();
      ctx.fill();

      // Tiny stars
      ctx.fillStyle = primary;
      const stars = [
        [mx - 90 * s, my - 12 * s, 3.5 * s],
        [mx - 58 * s, my + 22 * s, 2.5 * s],
        [mx + 68 * s, my - 18 * s, 3 * s],
        [mx + 104 * s, my + 12 * s, 2.5 * s],
      ];
      for (const [sx, sy, sr] of stars) {
        ctx.globalAlpha = 0.65;
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'floral-vine-frame': {
      // Soft horizontal floral vine garlands top & bottom
      ctx.strokeStyle = primary;
      ctx.globalAlpha = 0.3;
      ctx.lineWidth = 2 * s;
      ctx.strokeRect(58 * s, 58 * s, w - 116 * s, h - 116 * s);

      const drawGarland = (gy: number) => {
        ctx.strokeStyle = accent;
        ctx.globalAlpha = 0.6;
        ctx.lineWidth = 2 * s;
        ctx.beginPath();
        ctx.moveTo(w * 0.28, gy);
        ctx.quadraticCurveTo(w * 0.5, gy - 16 * s, w * 0.72, gy);
        ctx.stroke();

        // Blossom dots along garland
        ctx.fillStyle = accent;
        for (const t of [0.35, 0.5, 0.65]) {
          const fx = w * t;
          const fy = t === 0.5 ? gy - 8 * s : gy - 3 * s;
          ctx.beginPath();
          ctx.arc(fx, fy, t === 0.5 ? 6 * s : 4 * s, 0, Math.PI * 2);
          ctx.fill();
        }
      };
      drawGarland(118 * s);
      break;
    }

    case 'life-story-split': {
      // Upper warm-brown editorial header band + lower crisp light surface
      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.94;
      ctx.fillRect(0, 0, w, h * 0.25);

      ctx.strokeStyle = primary;
      ctx.globalAlpha = 0.16;
      ctx.lineWidth = 2 * s;
      ctx.strokeRect(56 * s, h * 0.25 + 40 * s, w - 112 * s, h * 0.75 - 104 * s);
      break;
    }

    case 'swiss-monochrome-grid': {
      // Clean minimalist grid lines + top corner index mark
      ctx.strokeStyle = primary;
      ctx.globalAlpha = 0.18;
      ctx.lineWidth = 1.5 * s;
      ctx.beginPath();
      ctx.moveTo(76 * s, 118 * s);
      ctx.lineTo(w - 76 * s, 118 * s);
      ctx.moveTo(76 * s, h - 118 * s);
      ctx.lineTo(w - 76 * s, h - 118 * s);
      ctx.stroke();

      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.arc(w - 92 * s, 90 * s, 8 * s, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
  }

  ctx.restore();
}
