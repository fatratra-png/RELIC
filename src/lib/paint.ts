import type { Exhibit } from "@/data/exhibits";

/** Plates are painted at 4:5. Everything below is in plate pixels. */
export const PLATE_W = 800;
export const PLATE_H = 1000;

function rng(seed: string) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

const DISPLAY = "var(--font-archivo), system-ui, sans-serif";
const SERIF = "var(--font-newsreader), Georgia, serif";
const MONO = "var(--font-plex-mono), ui-monospace, monospace";

// Canvas cannot read CSS variables, so resolve them from the document once.
function font(weight: string | number, px: number, family: string) {
  const name = family.match(/--font-[\w-]+/)?.[0];
  const resolved = name && typeof document !== "undefined"
    ? getComputedStyle(document.documentElement).getPropertyValue(name).trim()
    : "";
  return `${weight} ${px}px ${resolved || family.split(",").slice(1).join(",")}`;
}

function rr(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
}

const W = PLATE_W, H = PLATE_H;

type Painter = (c: CanvasRenderingContext2D, r: () => number) => void;

const P: Record<Exhibit["art"], Painter> = {
  numerals(c) {
    c.fillStyle = "#f0bf2c"; c.fillRect(0, 0, W, H);
    c.save(); c.translate(W / 2, H / 2); c.rotate(-0.06);
    c.strokeStyle = "#1c1e1c"; c.lineWidth = 10;
    c.beginPath(); c.moveTo(-330, 0); c.lineTo(330, 0); c.stroke();
    c.beginPath(); c.moveTo(0, 0); c.lineTo(-40, 120); c.lineTo(40, 120); c.closePath(); c.fillStyle = "#1c1e1c"; c.fill();
    c.font = font(900, 420, DISPLAY); c.textAlign = "center"; c.textBaseline = "alphabetic";
    c.fillText("6", -170, -20);
    c.textBaseline = "top"; c.fillText("7", 170, 150);
    c.restore();
  },
  stage(c, r) {
    for (let x = 0; x < W; x += 20) {
      c.fillStyle = `hsl(355 ${55 + r() * 10}% ${12 + r() * 10}%)`;
      c.fillRect(x, 0, 20, H * 0.68);
    }
    c.fillStyle = "#2a1c10"; c.fillRect(0, H * 0.68, W, H * 0.32);
    c.fillStyle = "#c9a24a"; c.fillRect(0, H * 0.68, W, 6);
    const fig = (x: number, h: number) => {
      c.fillStyle = "#0c0c0c";
      c.fillRect(x - 28, H * 0.68 - h, 56, h);
      c.beginPath(); c.arc(x, H * 0.68 - h - 34, 30, 0, Math.PI * 2); c.fill();
    };
    fig(300, 250); fig(500, 240);
    c.strokeStyle = "#f4efe2"; c.lineWidth = 6; c.lineCap = "round";
    for (let i = 0; i < 4; i++) {
      c.globalAlpha = 1 - i * 0.22;
      c.beginPath(); c.arc(400, 520 + i * 18, 110 - i * 14, Math.PI * 1.08, Math.PI * 1.9); c.stroke();
    }
    c.globalAlpha = 1;
    c.fillStyle = "#d22"; c.beginPath(); c.arc(70, 920, 10, 0, 7); c.fill();
    c.fillStyle = "#f4efe2"; c.font = font(700, 30, DISPLAY); c.fillText("LIVE", 92, 931);
  },
  shiba(c, r) {
    c.fillStyle = "#e7dcc6"; c.fillRect(0, 0, W, H);
    c.fillStyle = "#d9963f";
    c.beginPath(); c.moveTo(250, 330); c.lineTo(300, 180); c.lineTo(370, 300); c.fill();
    c.beginPath(); c.moveTo(550, 330); c.lineTo(500, 180); c.lineTo(430, 300); c.fill();
    c.beginPath(); c.ellipse(400, 470, 220, 200, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#f6ead2";
    c.beginPath(); c.ellipse(400, 560, 140, 110, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#1c1e1c";
    c.beginPath(); c.ellipse(340, 430, 18, 12, 0, 0, 7); c.ellipse(470, 430, 18, 12, 0, 0, 7); c.fill();
    c.fillStyle = "#f6ead2"; // the sideways glance
    c.beginPath(); c.arc(330, 428, 6, 0, 7); c.arc(460, 428, 6, 0, 7); c.fill();
    c.fillStyle = "#1c1e1c"; c.beginPath(); c.ellipse(400, 520, 26, 18, 0, 0, 7); c.fill();
    const words = ["wow", "such relic", "very archive", "much 2013", "so preserve", "amaze"];
    const colors = ["#e0218a", "#0f9fd8", "#2bb32b", "#e5321c", "#6a2fd6", "#d68b00"];
    const spots = [[90, 120], [520, 110], [60, 820], [470, 860], [80, 700], [560, 720]];
    c.font = `40px "Comic Sans MS", "Chalkboard SE", "Comic Neue", sans-serif`;
    words.forEach((w, i) => {
      c.fillStyle = colors[i];
      c.fillText(w, spots[i][0] + r() * 20, spots[i][1] + r() * 20);
    });
  },
  triptych(c) {
    c.fillStyle = "#ece7dc"; c.fillRect(0, 0, W, H);
    const figs: [number, string, string][] = [[180, "#b8342a", "the new"], [400, "#2c4a86", "you"], [620, "#3d8a7f", "the old"]];
    for (const [x, col, label] of figs) {
      c.fillStyle = col;
      c.fillRect(x - 60, 300, 120, 520);
      c.beginPath(); c.arc(x, 240, 54, 0, 7); c.fill();
      c.fillStyle = "#1c1e1c"; c.font = font("italic 400", 34, SERIF); c.textAlign = "center";
      c.fillText(label, x, 880);
    }
    c.strokeStyle = "#1c1e1c"; c.lineWidth = 3; c.setLineDash([10, 10]);
    c.beginPath(); c.moveTo(380, 240); c.quadraticCurveTo(300, 160, 220, 230); c.stroke();
    c.beginPath(); c.moveTo(600, 240); c.quadraticCurveTo(520, 170, 430, 230); c.stroke();
    c.setLineDash([]);
  },
  slab(c, r) {
    c.fillStyle = "#d6d4cd"; c.fillRect(0, 0, W, H);
    rr(c, 230, 120, 340, 720, 52); c.fillStyle = "#151617"; c.fill();
    rr(c, 248, 140, 304, 680, 36); c.fillStyle = "#26303a"; c.fill();
    const tones = ["#e9b949", "#5aa469", "#4b7bd1", "#d9534f", "#a07cd8", "#eee", "#3fb3c4", "#f08a3c"];
    for (let row = 0; row < 5; row++)
      for (let col = 0; col < 4; col++) {
        rr(c, 270 + col * 70, 200 + row * 88, 50, 50, 12);
        c.fillStyle = tones[Math.floor(r() * tones.length)]; c.fill();
      }
    rr(c, 360, 150, 80, 18, 9); c.fillStyle = "#151617"; c.fill();
  },
  feed(c) {
    c.fillStyle = "#e9ebee"; c.fillRect(0, 0, W, H);
    c.fillStyle = "#3b5a9a"; c.fillRect(0, 0, W, 90);
    c.fillStyle = "#fff"; c.font = font(800, 40, DISPLAY); c.fillText("feed", 40, 60);
    for (let i = 0; i < 5; i++) {
      const y = 130 + i * 190;
      c.fillStyle = "#fff"; c.fillRect(60, y, 680, 160);
      c.fillStyle = "#c7ccd6"; c.fillRect(84, y + 24, 56, 56);
      c.fillStyle = "#3b5a9a"; c.fillRect(160, y + 30, 160, 14);
      c.fillStyle = "#d4d8df"; c.fillRect(160, y + 64, 520, 10); c.fillRect(160, y + 88, 440, 10);
    }
    const g = c.createLinearGradient(0, H * 0.6, 0, H);
    g.addColorStop(0, "rgba(233,235,238,0)"); g.addColorStop(1, "#e9ebee");
    c.fillStyle = g; c.fillRect(0, H * 0.6, W, H * 0.4);
  },
  thumb(c) {
    c.fillStyle = "#3b5a9a"; c.fillRect(0, 0, W, H);
    c.fillStyle = "#f4f4f0";
    rr(c, 250, 430, 90, 260, 14); c.fill();
    rr(c, 360, 430, 230, 260, 40); c.fill();
    c.beginPath(); c.moveTo(370, 440); c.lineTo(420, 250); c.quadraticCurveTo(470, 230, 470, 300); c.lineTo(450, 440); c.fill();
    c.font = font(500, 46, MONO); c.textAlign = "center"; c.fillText("1,204,881", 400, 820);
  },
  chirp(c) {
    c.fillStyle = "#eef5f9"; c.fillRect(0, 0, W, H);
    rr(c, 80, 260, 640, 380, 20); c.strokeStyle = "#9bb6c6"; c.lineWidth = 4; c.stroke();
    c.fillStyle = "#c9d8e1";
    [600, 560, 610, 590, 300].forEach((w, i) => c.fillRect(120, 310 + i * 56, w - 40, 18));
    c.font = font(600, 120, DISPLAY); c.fillStyle = "#c22e2e"; c.textAlign = "right"; c.fillText("0", 720, 800);
    c.font = font(400, 40, MONO); c.fillStyle = "#6c8796"; c.fillText("/ 140", 720, 860);
  },
  blocks(c, r) {
    c.fillStyle = "#9cc7e8"; c.fillRect(0, 0, W, H);
    const s = 46;
    const cube = (gx: number, gy: number, gz: number) => {
      const x = 400 + (gx - gy) * s, y = 560 + (gx + gy) * s * 0.5 - gz * s;
      c.fillStyle = "#6aa84f"; c.beginPath(); c.moveTo(x, y); c.lineTo(x + s, y + s / 2); c.lineTo(x, y + s); c.lineTo(x - s, y + s / 2); c.fill();
      c.fillStyle = "#8b5a2b"; c.beginPath(); c.moveTo(x - s, y + s / 2); c.lineTo(x, y + s); c.lineTo(x, y + 2 * s); c.lineTo(x - s, y + 1.5 * s); c.fill();
      c.fillStyle = "#6e4622"; c.beginPath(); c.moveTo(x + s, y + s / 2); c.lineTo(x, y + s); c.lineTo(x, y + 2 * s); c.lineTo(x + s, y + 1.5 * s); c.fill();
    };
    for (let gx = -4; gx < 4; gx++)
      for (let gy = -4; gy < 4; gy++) {
        const h = Math.floor(r() * 3);
        for (let z = 0; z <= h; z++) cube(gx, gy, z);
      }
  },
  circle(c) {
    c.fillStyle = "#b9c2a0"; c.fillRect(0, 0, W, H);
    c.strokeStyle = "rgba(60,70,40,.25)"; c.lineWidth = 2;
    for (let i = 1; i < 14; i++) { c.beginPath(); c.ellipse(300, 600, i * 40, i * 30, 0.4, 0, 7); c.stroke(); }
    c.fillStyle = "rgba(60,40,140,.28)"; c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = "destination-out";
    c.beginPath(); c.arc(430, 470, 300, 0, 7); c.fill();
    c.globalCompositeOperation = "source-over";
    c.strokeStyle = "#fff"; c.lineWidth = 5; c.beginPath(); c.arc(430, 470, 300, 0, 7); c.stroke();
    c.lineWidth = 3; c.setLineDash([12, 10]); c.beginPath(); c.arc(510, 520, 110, 0, 7); c.stroke(); c.setLineDash([]);
    c.fillStyle = "#e63946"; c.beginPath(); c.arc(520, 540, 12, 0, 7); c.fill();
    c.fillStyle = "#fff"; c.font = font(700, 40, DISPLAY); c.fillText("1 remaining", 50, 940);
  },
  chat(c) {
    c.fillStyle = "#f5f4f0"; c.fillRect(0, 0, W, H);
    c.fillStyle = "#2b2b2b"; c.font = font("400", 44, SERIF); c.textAlign = "center";
    c.fillText("How can I help you today?", 400, 440);
    rr(c, 90, 560, 620, 90, 45); c.fillStyle = "#fff"; c.fill(); c.strokeStyle = "#d6d3cb"; c.lineWidth = 2; c.stroke();
    c.fillStyle = "#2b2b2b"; c.fillRect(130, 585, 3, 40);
  },
  dots(c) {
    c.fillStyle = "#f2f2f4"; c.fillRect(0, 0, W, H);
    rr(c, 220, 420, 360, 170, 85); c.fillStyle = "#dcdce1"; c.fill();
    c.beginPath(); c.arc(240, 600, 26, 0, 7); c.fill();
    c.beginPath(); c.arc(214, 636, 12, 0, 7); c.fill();
    [0.5, 0.75, 1].forEach((a, i) => {
      c.fillStyle = `rgba(110,110,118,${a})`;
      c.beginPath(); c.arc(320 + i * 80, 505, 24, 0, 7); c.fill();
    });
  },
  dress(c) {
    const stripes = 14;
    for (let i = 0; i < stripes; i++) {
      const y = (i * H) / stripes;
      c.fillStyle = i % 2 ? "#1d1a24" : "#3f57a6"; c.fillRect(0, y, W / 2, H / stripes + 1);
      c.fillStyle = i % 2 ? "#9c8048" : "#e9e5df"; c.fillRect(W / 2, y, W / 2, H / stripes + 1);
    }
    c.fillStyle = "#f4f2ec"; c.fillRect(W / 2 - 2, 0, 4, H);
  },
  bucket(c, r) {
    c.fillStyle = "#cfe4ea"; c.fillRect(0, 0, W, H);
    c.fillStyle = "#c33b2e";
    c.beginPath(); c.moveTo(250, 640); c.lineTo(550, 640); c.lineTo(510, 900); c.lineTo(290, 900); c.fill();
    c.strokeStyle = "#7a2219"; c.lineWidth = 6; c.beginPath(); c.arc(400, 640, 150, Math.PI, 0); c.stroke();
    c.strokeStyle = "#4b9bbf"; c.lineWidth = 5; c.lineCap = "round";
    for (let i = 0; i < 26; i++) {
      const x = 260 + r() * 280;
      c.beginPath(); c.moveTo(x, 80 + r() * 60); c.lineTo(x + (r() - 0.5) * 40, 300 + r() * 280); c.stroke();
    }
    c.fillStyle = "rgba(255,255,255,.9)";
    for (let i = 0; i < 7; i++) {
      c.save(); c.translate(270 + r() * 260, 200 + r() * 360); c.rotate(r()); c.fillRect(-22, -22, 44, 44); c.restore();
    }
  },
  floppy(c) {
    c.fillStyle = "#cbc6b8"; c.fillRect(0, 0, W, H);
    rr(c, 160, 260, 480, 480, 14); c.fillStyle = "#1f2226"; c.fill();
    c.fillStyle = "#b8bcc2"; c.fillRect(290, 260, 230, 150);
    c.fillStyle = "#1f2226"; c.fillRect(440, 282, 50, 106);
    c.fillStyle = "#f3f1ea"; c.fillRect(220, 500, 360, 220);
    c.strokeStyle = "#c33"; c.lineWidth = 3; c.beginPath(); c.moveTo(240, 550); c.lineTo(560, 550); c.stroke();
    c.fillStyle = "#555"; c.font = font("italic 400", 32, SERIF); c.fillText("final_final_v3", 245, 610);
  },
  cable(c, r) {
    c.fillStyle = "#dedcd5"; c.fillRect(0, 0, W, H);
    c.strokeStyle = "#fbfbf8"; c.lineWidth = 7; c.lineCap = "round";
    c.shadowColor = "rgba(0,0,0,.18)"; c.shadowBlur = 8; c.shadowOffsetY = 4;
    c.beginPath(); c.moveTo(250, 140);
    let x = 250, y = 140;
    for (let i = 0; i < 14; i++) {
      const nx = 200 + r() * 400, ny = 300 + r() * 420;
      c.bezierCurveTo(x + (r() - 0.5) * 300, y + 120, nx + (r() - 0.5) * 300, ny - 120, nx, ny);
      x = nx; y = ny;
    }
    c.lineTo(400, 900); c.stroke();
    c.fillStyle = "#fbfbf8";
    c.beginPath(); c.ellipse(250, 120, 34, 44, 0.3, 0, 7); c.fill();
    c.beginPath(); c.moveTo(250, 140); c.quadraticCurveTo(450, 60, 560, 140); c.stroke();
    c.beginPath(); c.ellipse(560, 120, 34, 44, -0.3, 0, 7); c.fill();
    c.fillRect(388, 900, 24, 60);
    c.shadowColor = "transparent";
  },
  faces(c, r) {
    c.fillStyle = "#1b1d22"; c.fillRect(0, 0, W, H);
    const tones = ["#6b5b4b", "#4c5d6e", "#7a6a55", "#3e4a3e", "#5e4d5f", "#6f6250"];
    for (let row = 0; row < 4; row++)
      for (let col = 0; col < 3; col++) {
        const x = 40 + col * 245, y = 80 + row * 215;
        c.fillStyle = tones[Math.floor(r() * tones.length)]; c.fillRect(x, y, 230, 200);
        c.fillStyle = "rgba(0,0,0,.35)";
        c.beginPath(); c.arc(x + 115, y + 90, 40, 0, 7); c.fill();
        c.fillRect(x + 55, y + 140, 120, 60);
        if (r() > 0.6) { c.fillStyle = "#d33"; c.beginPath(); c.arc(x + 205, y + 175, 10, 0, 7); c.fill(); }
      }
    c.fillStyle = "#f1f1f1"; c.font = font("italic 400", 34, SERIF); c.textAlign = "center";
    c.fillText("you’re on mute", 400, 960);
  },

  // ── Forgotten plates: archival photographs of objects, sodium light on black.
  photo(c) {
    c.fillStyle = "#050505"; c.fillRect(0, 0, W, H);
    c.fillStyle = "#e9e3d3"; c.fillRect(170, 220, 460, 560);
    c.fillStyle = "#151412"; c.fillRect(196, 246, 408, 470);
    c.fillStyle = "#3a352b"; c.fillRect(330, 300, 120, 330);
    c.fillStyle = "rgba(240,225,180,.55)";
    c.beginPath(); c.moveTo(330, 630); c.lineTo(450, 630); c.lineTo(560, 716); c.lineTo(250, 716); c.fill();
  },
  key(c) {
    c.fillStyle = "#050505"; c.fillRect(0, 0, W, H);
    c.strokeStyle = "#d9c9a3"; c.lineWidth = 16;
    c.beginPath(); c.arc(400, 300, 90, 0, 7); c.stroke();
    c.beginPath(); c.moveTo(400, 390); c.lineTo(400, 760); c.stroke();
    c.lineWidth = 14; c.beginPath(); c.moveTo(400, 700); c.lineTo(470, 700); c.moveTo(400, 650); c.lineTo(450, 650); c.moveTo(400, 750); c.lineTo(480, 750); c.stroke();
    c.lineWidth = 2; c.beginPath(); c.moveTo(330, 260); c.lineTo(220, 180); c.stroke();
    c.fillStyle = "#cdbf9c"; c.save(); c.translate(180, 150); c.rotate(-0.4); c.fillRect(-60, -30, 120, 60);
    c.fillStyle = "#3a3936"; c.font = font("italic 400", 18, SERIF); c.fillText("spare — do not", -54, 0); c.fillText("lose", -54, 20); c.restore();
  },
  cassette(c) {
    c.fillStyle = "#050505"; c.fillRect(0, 0, W, H);
    rr(c, 130, 330, 540, 340, 18); c.fillStyle = "#1d1c1a"; c.fill(); c.strokeStyle = "#5a554b"; c.lineWidth = 3; c.stroke();
    c.fillStyle = "#e6dcc3"; c.fillRect(170, 360, 460, 120);
    c.fillStyle = "#3a3936"; c.font = font("italic 400", 44, SERIF); c.fillText("Side B —", 190, 425);
    c.strokeStyle = "#3a3936"; c.lineWidth = 4; c.beginPath(); c.moveTo(360, 412); c.lineTo(560, 405); c.stroke();
    for (const x of [300, 500]) { c.beginPath(); c.arc(x, 570, 44, 0, 7); c.strokeStyle = "#d9c9a3"; c.lineWidth = 6; c.stroke(); }
  },
  memory(c, r) {
    c.fillStyle = "#000"; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 60; i++) {
      c.strokeStyle = `rgba(217,201,163,${0.04 + r() * 0.12})`; c.lineWidth = 1 + r() * 2;
      c.beginPath(); c.ellipse(400, 500, 30 + i * 6 + r() * 8, 24 + i * 7 + r() * 8, r() * 0.3, 0, 7); c.stroke();
    }
    const g = c.createRadialGradient(400, 500, 0, 400, 500, 120);
    g.addColorStop(0, "rgba(255,240,205,.9)"); g.addColorStop(1, "rgba(255,240,205,0)");
    c.fillStyle = g; c.fillRect(0, 0, W, H);
  },
  orb(c) {
    c.fillStyle = "#050505"; c.fillRect(0, 0, W, H);
    const g = c.createRadialGradient(350, 440, 20, 400, 500, 220);
    g.addColorStop(0, "#d9c9a3"); g.addColorStop(0.5, "#5d4f39"); g.addColorStop(1, "#050505");
    c.fillStyle = g; c.beginPath(); c.arc(400, 500, 220, 0, 7); c.fill();
  },
  monolith(c) {
    c.fillStyle = "#0b0b0b"; c.fillRect(0, 0, W, H);
    c.fillStyle = "#000"; c.fillRect(300, 200, 200, 600);
    c.strokeStyle = "rgba(217,201,163,.18)"; c.lineWidth = 2; c.strokeRect(300, 200, 200, 600);
    c.fillStyle = "rgba(217,201,163,.4)"; c.font = font(400, 24, MONO); c.textAlign = "center"; c.fillText("404 mm", 400, 860);
  },
  dish(c) {
    c.fillStyle = "#020304"; c.fillRect(0, 0, W, H);
    c.strokeStyle = "#d9c9a3"; c.lineWidth = 3; c.beginPath(); c.moveTo(40, 500);
    for (let x = 40; x < 760; x += 2) {
      const p = [160, 320, 480, 640].some((px) => Math.abs(x - px) < 22);
      c.lineTo(x, 500 + (p ? Math.sin(x * 0.9) * 140 : Math.sin(x * 1.7) * 6));
    }
    c.stroke();
    c.fillStyle = "rgba(217,201,163,.5)"; c.font = font(400, 24, MONO); c.fillText("1420.405 MHz", 40, 900);
  },
  numbers(c) {
    c.fillStyle = "#050505"; c.fillRect(0, 0, W, H);
    c.font = font(400, 40, MONO);
    for (let row = 0; row < 18; row++) {
      c.fillStyle = `rgba(217,201,163,${0.15 + (row / 18) * 0.7})`;
      c.fillText(row === 17 ? "4 0 4 1 9 6 7 0 0  0" : "4 0 4 1 9 6 7 0 0", 120, 110 + row * 48);
    }
  },
  dossier(c, r) {
    c.fillStyle = "#050505"; c.fillRect(0, 0, W, H);
    c.save(); c.translate(400, 500); c.rotate(-0.03);
    c.fillStyle = "#d8d0bc"; c.fillRect(-270, -380, 540, 760);
    c.fillStyle = "#a3261c"; c.font = font(700, 34, DISPLAY); c.fillText("2041-Δ", -230, -310);
    for (let i = 0; i < 20; i++) {
      const y = -240 + i * 30, w = 200 + r() * 260;
      c.fillStyle = r() > 0.65 ? "#0a0a0a" : "rgba(40,36,30,.45)";
      c.fillRect(-230, y, w, r() > 0.65 ? 20 : 8);
    }
    c.restore();
  },
  envelope(c) {
    c.fillStyle = "#050505"; c.fillRect(0, 0, W, H);
    c.fillStyle = "#cfc5ab"; c.fillRect(140, 330, 520, 340);
    c.strokeStyle = "#9b8f72"; c.lineWidth = 3;
    c.beginPath(); c.moveTo(140, 330); c.lineTo(400, 520); c.lineTo(660, 330); c.stroke();
    c.fillStyle = "#8c1d14"; c.beginPath(); c.arc(400, 520, 44, 0, 7); c.fill();
    c.fillStyle = "#5e120c"; c.beginPath(); c.arc(400, 520, 26, 0, 7); c.fill();
  },
  statues(c) {
    c.fillStyle = "#0a0a09"; c.fillRect(0, 0, W, H);
    c.fillStyle = "#2b2925"; c.fillRect(60, 760, 680, 90);
    [180, 400, 620].forEach((x, i) => {
      const g = c.createLinearGradient(x - 70, 0, x + 70, 0);
      g.addColorStop(0, "#3a3020"); g.addColorStop(0.5, "#8a6f45"); g.addColorStop(1, "#2a2218");
      c.fillStyle = g;
      c.fillRect(x - 70, 420, 140, 220); // jacket
      c.fillRect(x - 60, 640, 50, 120); c.fillRect(x + 10, 640, 50, 120); // legs
      c.fillRect(x - 22, 395, 44, 30); // neck, cut clean
      c.fillStyle = "#c9b48a"; c.fillRect(x - 22, 392, 44, 4);
      c.fillStyle = "rgba(217,201,163,.5)"; c.font = font(400, 18, MONO); c.textAlign = "center";
      c.fillText(["XI", "TRUMP", "PUTIN"][i], x, 815);
    });
  },
  toppling(c) {
    c.fillStyle = "#0a0a09"; c.fillRect(0, 0, W, H);
    c.save(); c.translate(260, 760); c.rotate(-0.45);
    c.fillStyle = "#7a6440"; c.fillRect(-50, -420, 100, 420); c.beginPath(); c.arc(0, -460, 45, 0, 7); c.fill();
    c.restore();
    c.strokeStyle = "#d9c9a3"; c.lineWidth = 3;
    for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(80, 380); c.lineTo(480 + i * 45, 700 + (i % 2) * 20); c.stroke(); }
    c.fillStyle = "#d9c9a3";
    for (let i = 0; i < 6; i++) { const x = 480 + i * 45; c.fillRect(x, 700, 22, 110); c.beginPath(); c.arc(x + 11, 688, 14, 0, 7); c.fill(); }
  },
  smoke(c, r) {
    c.fillStyle = "#0b0b0b"; c.fillRect(0, 0, W, H);
    c.fillStyle = "#8d8b86"; c.fillRect(320, 380, 160, 380); c.fillRect(300, 760, 200, 60);
    for (let i = 0; i < 90; i++) {
      const x = 400 + (r() - 0.5) * 260, y = 330 + (r() - 0.5) * 220, rad = 40 + r() * 80;
      const g = c.createRadialGradient(x, y, 0, x, y, rad);
      g.addColorStop(0, "rgba(190,188,182,.22)"); g.addColorStop(1, "rgba(190,188,182,0)");
      c.fillStyle = g; c.beginPath(); c.arc(x, y, rad, 0, 7); c.fill();
    }
  },
  fossil(c) {
    c.fillStyle = "#0a0908"; c.fillRect(0, 0, W, H);
    c.strokeStyle = "#d9c9a3"; c.lineCap = "round";
    c.lineWidth = 10; c.beginPath(); c.moveTo(120, 640); c.quadraticCurveTo(330, 420, 560, 460); c.quadraticCurveTo(650, 470, 700, 420); c.stroke();
    for (let i = 0; i < 12; i++) {
      const t = i / 11, x = 260 + t * 260, y = 520 - Math.sin(t * Math.PI) * 50;
      c.lineWidth = 5; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 20, y + 120 - t * 30, x - 10, y + 170 - t * 50); c.stroke();
    }
    c.lineWidth = 8; c.beginPath(); c.moveTo(420, 600); c.lineTo(440, 760); c.lineTo(400, 860); c.moveTo(500, 590); c.lineTo(530, 760); c.lineTo(500, 860); c.stroke();
    c.beginPath(); c.moveTo(690, 400); c.lineTo(760, 380); c.lineTo(770, 440); c.lineTo(700, 450); c.closePath(); c.stroke();
  },
  engineer(c) {
    c.fillStyle = "#0c0d0e"; c.fillRect(0, 0, W, H);
    rr(c, 100, 220, 600, 420, 14); c.fillStyle = "#16181a"; c.fill(); c.strokeStyle = "#3a3d40"; c.lineWidth = 3; c.stroke();
    c.font = font(400, 24, MONO); c.fillStyle = "#d9c9a3";
    ["$ git commit -m \"fix typo\"", "[main 4f0c1e2] fix typo", " 1 file changed, 1 insertion(+)", "$ git push", "  ci / verify    passed", "$ logout", ""].forEach((l, i) => c.fillText(l, 130, 280 + i * 42));
    c.fillStyle = "#d9c9a3"; c.fillRect(130, 280 + 6 * 42 - 20, 14, 26);
    c.fillStyle = "#2a2826"; c.fillRect(60, 640, 680, 26);
  },
  crest(c) {
    c.fillStyle = "#ffffff"; c.fillRect(0, 0, W, H);
  },
};

/** Paints the plate; when the exhibit has a real photograph and it has loaded, draws that instead. */
export function paintPlate(canvas: HTMLCanvasElement, e: Exhibit, photo?: HTMLImageElement) {
  canvas.width = PLATE_W;
  canvas.height = PLATE_H;
  const c = canvas.getContext("2d");
  if (!c) return;
  c.save();
  P[e.art](c, rng(e.id));
  if (photo) {
    const contain = e.image?.fit === "contain";
    const k = contain
      ? Math.min((W * 0.7) / photo.width, (H * 0.7) / photo.height)
      : Math.max(W / photo.width, H / photo.height);
    const w = photo.width * k, h = photo.height * k;
    c.drawImage(photo, (W - w) / 2, (H - h) / 2, w, h);
  }
  c.restore();
}
