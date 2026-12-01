// Weather and holiday overlays drawn over the scene art. Everything is built once; ambience.css
// shows the layers that match the stage's data attributes, so nothing hidden ever animates.

function rng(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const uri = (svg: string) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
const f = (n: number) => n.toFixed(1);

// A repeating tile of particles, so a whole layer falls as one composited transform.
// Rain slants one tile width per tile height; that keeps the diagonal loop seamless.
function rainTile(seed: number, n: number, len: number, width: number, op: number): string {
  const r = rng(seed);
  const lines = Array.from({ length: n }, () => {
    const x = r() * 190;
    const y = r() * 760;
    const l = len * (0.7 + r() * 0.6);
    return `<path d="M${f(x)} ${f(y)}l${f(l * 0.25)} ${f(l)}"/>`;
  });
  return uri(
    `<svg xmlns="http://www.w3.org/2000/svg" width="190" height="760"><g stroke="#D6E2F0" stroke-width="${width}" ` +
      `stroke-linecap="round" opacity="${op}">${lines.join("")}</g></svg>`,
  );
}

function snowTile(seed: number, n: number, size: number, blur: number): string {
  const r = rng(seed);
  const flakes = Array.from(
    { length: n },
    () => `<circle cx="${f(r() * 480)}" cy="${f(r() * 760)}" r="${f(size * (0.6 + r() * 0.8))}"/>`,
  );
  const filter = blur ? `<filter id="b"><feGaussianBlur stdDeviation="${blur}"/></filter>` : "";
  return uri(
    `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="760">${filter}` +
      `<g fill="#F4F7FB" ${blur ? 'filter="url(#b)"' : ""}>${flakes.join("")}</g></svg>`,
  );
}

// Cumulus across two screen widths, so translating by one width loops. Each puff carries its own
// top-lit gradient and later (lower) puffs overlap earlier ones, which reads as volume.
function clouds(seed: number, n: number, y0: number, y1: number, scale: number): string {
  const r = rng(seed);
  const shapes: string[] = [];
  for (let i = 0; i < n; i++) {
    const cx = (i + 0.2 + r() * 0.6) * (1920 / n);
    const base = y0 + r() * (y1 - y0);
    const w = (220 + r() * 220) * scale;
    const puffs = Array.from({ length: 16 }, () => {
      const t = r() - 0.5;
      const dome = Math.cos(t * Math.PI);
      const rad = w * (0.07 + 0.09 * dome) * (0.75 + r() * 0.5);
      return { x: cx + t * w, y: base - rad * 0.55 - dome * w * 0.1 * r(), rad };
    }).sort((p, q) => p.y - q.y);
    const body = puffs.map((p) => `<circle cx="${f(p.x)}" cy="${f(p.y)}" r="${f(p.rad)}"/>`).join("");
    shapes.push(
      `<clipPath id="amb-cc${seed}-${i}"><rect x="${f(cx - w)}" y="0" width="${f(2 * w)}" height="${f(base + 4)}"/></clipPath>` +
        `<g clip-path="url(#amb-cc${seed}-${i})">${body}</g>`,
    );
  }
  const body = shapes.join("");
  return (
    `<svg viewBox="0 0 3840 420" width="3840" height="420"><defs><linearGradient id="amb-cl${seed}" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset=".2" style="stop-color:var(--cloud-hi)"/><stop offset="1" style="stop-color:var(--cloud-lo)"/></linearGradient>` +
    `<filter id="amb-cb${seed}" x="-10%" y="-30%" width="120%" height="160%"><feGaussianBlur stdDeviation="${f(2.4 * scale)}"/></filter></defs>` +
    `<g fill="url(#amb-cl${seed})" filter="url(#amb-cb${seed})">${body}<g transform="translate(1920 0)">${body.replace(/amb-cc/g, "amb-cd")}</g></g></svg>`
  );
}

const burst = (n: number, r: number) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const x = Math.cos(a);
    const y = Math.sin(a);
    return (
      `<path d="M${f(x * r * 0.25)} ${f(y * r * 0.25)}L${f(x * r * 0.85)} ${f(y * r * 0.85)}"/>` +
      `<circle cx="${f(x * r)}" cy="${f(y * r)}" r="3.2" stroke="none"/>`
    );
  }).join("");

const FIREWORK =
  `<svg viewBox="-110 -110 220 220"><g stroke="var(--fw)" fill="var(--fw)" stroke-width="2.6" stroke-linecap="round">${burst(18, 96)}</g>` +
  `<g stroke="var(--fw2)" fill="var(--fw2)" stroke-width="2" stroke-linecap="round" transform="rotate(10)">${burst(12, 54)}</g></svg>`;

const BAT =
  '<svg viewBox="0 0 64 28"><path fill="#120C14" d="M32 10C30 6 28 5 26 7C22 2 12 0 2 6C8 8 10 12 10 16C14 13 18 14 20 18' +
  "C22 15 26 15 28 17C29 19 30 20 32 21C34 20 35 19 36 17C38 15 42 15 44 18C46 14 50 13 54 16C54 12 56 8 62 6C52 0 42 2 38 7" +
  'C36 5 34 6 32 10Z"/></svg>';

const HEART =
  '<svg viewBox="0 0 32 30"><path d="M16 29C6 21 0 15 0 8.5A8 8 0 0 1 16 5A8 8 0 0 1 32 8.5C32 15 26 21 16 29Z"/></svg>';

const JACK =
  '<svg viewBox="0 0 120 100"><ellipse cx="60" cy="96" rx="52" ry="5" fill="#000" opacity=".35"/>' +
  '<path d="M56 18C55 10 60 4 66 4L64 18Z" fill="#3E5A26"/>' +
  '<g fill="#E8731E"><ellipse cx="38" cy="58" rx="30" ry="38"/><ellipse cx="82" cy="58" rx="30" ry="38"/><ellipse cx="60" cy="58" rx="30" ry="40" fill="#F08A2A"/></g>' +
  '<path d="M30 30C26 46 26 72 32 88M90 30C94 46 94 72 88 88" stroke="#B9531A" stroke-width="2" fill="none" opacity=".7"/>' +
  '<g class="jack-face" fill="#FFD36A"><path d="M38 48L50 48L44 38Z"/><path d="M70 48L82 48L76 38Z"/>' +
  '<path d="M34 64C44 70 52 72 60 72C68 72 76 70 86 64C82 78 72 84 60 84C48 84 38 78 34 64ZM52 72V78H58V72ZM64 72V78H70V72Z" fill-rule="evenodd"/></g></svg>';

const WREATH =
  '<svg viewBox="0 0 120 130"><g fill="none" stroke-linecap="round">' +
  '<circle cx="60" cy="60" r="40" stroke="#1F4A2E" stroke-width="26"/>' +
  Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2;
    const c = i % 2 ? "#2F6A3E" : "#3C7C48";
    return `<path d="M${f(60 + Math.cos(a) * 30)} ${f(60 + Math.sin(a) * 30)}l${f(Math.cos(a + 1) * 22)} ${f(Math.sin(a + 1) * 22)}" stroke="${c}" stroke-width="9"/>`;
  }).join("") +
  "</g>" +
  [0.3, 1.4, 2.6, 3.7, 4.9]
    .map((a) => `<circle cx="${f(60 + Math.cos(a) * 40)}" cy="${f(60 + Math.sin(a) * 40)}" r="5" fill="#C8322E"/>`)
    .join("") +
  '<path d="M60 96L44 124L56 118L60 126Z" fill="#B8262C"/><path d="M60 96L76 124L64 118L60 126Z" fill="#9E1F26"/>' +
  '<path d="M60 96C48 84 36 90 42 98C48 104 56 100 60 96C64 100 72 104 78 98C84 90 72 84 60 96Z" fill="#C8322E"/>' +
  '<circle cx="60" cy="96" r="5" fill="#9E1F26"/></svg>';

// A wire scalloped between hooks along the top edge of the screen, with something hung on it.
function garland(item: (x: number, y: number, i: number) => string, spacing: number): string {
  const hooks = 8;
  const span = 1920 / hooks;
  const sag = 16;
  const yAt = (x: number) => 6 + sag * Math.sin(((x % span) / span) * Math.PI);
  let wire = "M0 6";
  for (let h = 0; h < hooks; h++) wire += `Q${f(h * span + span / 2)} ${f(6 + sag * 2)} ${f((h + 1) * span)} 6`;
  const items = [];
  for (let x = spacing / 2, i = 0; x < 1920; x += spacing, i++) items.push(item(x, yAt(x), i));
  return `<svg viewBox="0 0 1920 72" width="1920" height="72"><defs>${bulbGlows}</defs><path d="${wire}" fill="none" stroke="var(--wire)" stroke-width="2"/>${items.join("")}</svg>`;
}

const bulbGlows = [0, 1, 2, 3]
  .map(
    (i) =>
      `<radialGradient id="amb-xg${i}"><stop offset="0" style="stop-color:var(--xb${i})" stop-opacity=".9"/>` +
      `<stop offset="1" style="stop-color:var(--xb${i})" stop-opacity="0"/></radialGradient>`,
  )
  .join("");

const bulb = (x: number, y: number, i: number) =>
  `<g transform="translate(${f(x)} ${f(y)}) rotate(${(i % 3) * 8 - 8})"><circle class="glow" cy="12" r="22" fill="url(#amb-xg${i % 4})"/>` +
  `<rect x="-3" y="0" width="6" height="5" rx="1" fill="#2A2A2E"/><ellipse cy="12" rx="5" ry="8" style="fill:var(--xb${i % 4})" stroke="var(--xb-line, none)" stroke-width="1.5"/></g>`;

const pennant = (colors: string[]) => (x: number, y: number, i: number) =>
  `<path d="M${f(x - 13)} ${f(y)}L${f(x + 13)} ${f(y)}L${f(x)} ${f(y + 22)}Z" fill="${colors[i % colors.length]}"/>`;

const shamrock = (x: number, y: number, i: number) =>
  `<g transform="translate(${f(x)} ${f(y + 18)}) rotate(${(i % 2) * 20 - 10}) scale(.9)" fill="${i % 2 ? "#2F8F4E" : "#3FAE5E"}">` +
  '<circle cx="-7" cy="-4" r="7.5"/><circle cx="7" cy="-4" r="7.5"/><circle cx="0" cy="-15" r="7.5"/>' +
  '<path d="M0 -4Q2 8 -4 16" stroke="#2A7A40" stroke-width="2.4" fill="none"/></g>';

const mapleLeaf = (x: number, y: number, i: number) =>
  `<path transform="translate(${f(x)} ${f(y + 4)}) rotate(${(i % 5) * 14 - 28}) scale(1.1)" fill="${["#D8662A", "#E89A3A", "#B8452A", "#C98A2E"][i % 4]}" ` +
  'd="M0 0L2 6L8 4L6 10L13 12L7 16L9 22L3 20L1 28H-1L-3 20L-9 22L-7 16L-13 12L-6 10L-8 4L-2 6Z"/>';

const heartBit = (x: number, y: number, i: number) =>
  `<path transform="translate(${f(x - 9)} ${f(y + 4)}) scale(.56)" fill="${i % 2 ? "#F4A7B9" : "#E0566E"}" d="M16 29C6 21 0 15 0 8.5A8 8 0 0 1 16 5A8 8 0 0 1 32 8.5C32 15 26 21 16 29Z"/>`;

export function ambienceLayers(): string {
  const fire = [1, 2, 3, 4].map((i) => `<i class="fw fw${i}">${FIREWORK}</i>`).join("");
  const bats = [1, 2, 3].map((i) => `<i class="bat bat${i}">${BAT}</i>`).join("");
  const r = rng(29);
  // The first five float in every theme; Careena shows all twelve.
  const hearts = Array.from({ length: 12 }, (_, i) => {
    const style = `--x:${Math.round(1060 + r() * 760)}px;--y:${Math.round(150 + r() * 220)}px;--s:${f(0.45 + r() * 0.45)};--t:${f(11 + r() * 8)}s;--d:${f(-r() * 18)}s`;
    return `<i class="heart${i < 5 ? "" : " extra"}" style="${style}">${HEART}</i>`;
  }).join("");
  return (
    `<div class="amb" aria-hidden="true">` +
    `<div class="wx-dim"></div>` +
    `<div class="wx-clouds far">${clouds(7, 5, 170, 300, 1)}</div>` +
    `<div class="wx-clouds near">${clouds(11, 4, 130, 250, 1.5)}</div>` +
    `<div class="wx-fog"><i></i><i></i></div>` +
    `<div class="wx-rain"><i class="far" style='background-image:${rainTile(3, 70, 22, 1.2, 0.35)}'></i>` +
    `<i class="near" style='background-image:${rainTile(5, 26, 38, 2, 0.5)}'></i></div>` +
    `<div class="wx-snow"><i class="far" style='background-image:${snowTile(13, 70, 1.6, 0)}'></i>` +
    `<i class="mid" style='background-image:${snowTile(17, 28, 2.8, 0.4)}'></i>` +
    `<i class="near" style='background-image:${snowTile(19, 8, 5, 1.6)}'></i></div>` +
    `<div class="wx-flash"></div>` +
    `<div class="hol-fireworks">${fire}</div>` +
    `<div class="hol-bats">${bats}</div>` +
    `<div class="hol-jacks"><i class="jack j1">${JACK}</i><i class="jack j2">${JACK}</i></div>` +
    `<div class="hol-hearts">${hearts}</div>` +
    `<div class="hol-wreath">${WREATH}</div>` +
    `</div>`
  );
}

export function ambienceTop(): string {
  return (
    `<div class="amb-top" aria-hidden="true">` +
    `<div class="hol-lights">${garland(bulb, 48)}</div>` +
    `<div class="hol-shamrocks">${garland(shamrock, 60)}</div>` +
    `<div class="hol-leafswag">${garland(mapleLeaf, 34)}</div>` +
    `<div class="hol-bunting">${garland(pennant(["#B22234", "#F4F1EA", "#2B3F8C"]), 34)}</div>` +
    `<div class="hol-heartstring">${garland(heartBit, 44)}</div>` +
    `</div>`
  );
}
