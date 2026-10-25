/**
 * RMF — "Riva Micro Finance" profile-picture logo generator
 * Renders 1080x1080 (and 512x512) PNGs from SVG using @resvg/resvg-js.
 *
 * Brand colours are taken from the website's Tailwind theme (tailwind.config.ts):
 *   brand 600 #087f5b · brand 500 #0b9b68 · brand 900 #103c32 · brand 950 #07241e · light #e9f8f1
 * Gold accent is used only for the growth arrow / divider accent.
 *
 * Run:  node brand/generate-logo.js
 */
const fs = require("fs");
const path = require("path");
const { Resvg } = require("/home/user/tools/node_modules/@resvg/resvg-js");

const FONT_DIR = "/home/user/tools/fonts";
const OUT = __dirname;
const fontFiles = fs
  .readdirSync(FONT_DIR)
  .filter((f) => f.endsWith(".ttf"))
  .map((f) => path.join(FONT_DIR, f));

const GOLD = "#f3b74a";
const GOLD_D = "#dd9a26";

/* ── helpers ─────────────────────────────────────────────── */
const defsCommon = `
  <linearGradient id="green" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#0fa873"/>
    <stop offset="0.55" stop-color="#087f5b"/>
    <stop offset="1" stop-color="#065940"/>
  </linearGradient>
  <linearGradient id="deep" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#14483c"/>
    <stop offset="1" stop-color="#07241e"/>
  </linearGradient>
  <linearGradient id="gold" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="${GOLD}"/>
    <stop offset="1" stop-color="${GOLD_D}"/>
  </linearGradient>
  <radialGradient id="glow" cx="0.28" cy="0.18" r="0.85">
    <stop offset="0" stop-color="#ffffff" stop-opacity="0.22"/>
    <stop offset="0.6" stop-color="#ffffff" stop-opacity="0.05"/>
    <stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
  </radialGradient>
`;

/** Coin ring made of two thin gold arcs (finance / trust motif) */
function coinRing(cx, cy, r, color, opacity, w = 6) {
  const arc = (startDeg, endDeg) => {
    const p = (deg) => {
      const a = (deg * Math.PI) / 180;
      return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    };
    const [x1, y1] = p(startDeg);
    const [x2, y2] = p(endDeg);
    const large = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;
    return `<path d="M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x2.toFixed(
      1
    )} ${y2.toFixed(1)}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" opacity="${opacity}"/>`;
  };
  return arc(-58, 138) + arc(142, 258);
}

/** Rising gold arrow: growth + a subtle underline that separates the wordmark from the name */
function growthArrow(color) {
  // curve ends at P; arrow head is a triangle oriented along the tangent
  const tipX = 706, tipY = 594;
  const deg = -22 * (Math.PI / 180); // tangent direction (pointing up-right)
  const back = 46, halfW = 27;
  const bx = tipX - back * Math.cos(deg), by = tipY - back * Math.sin(deg);
  const p1x = bx + halfW * Math.sin(deg), p1y = by - halfW * Math.cos(deg);
  const p2x = bx - halfW * Math.sin(deg), p2y = by + halfW * Math.cos(deg);
  return `
    <path d="M 344 672 C 462 662 566 646 660 612" fill="none" stroke="${color}"
          stroke-width="15" stroke-linecap="round"/>
    <path d="M ${tipX} ${tipY} L ${p1x.toFixed(1)} ${p1y.toFixed(1)} L ${p2x.toFixed(1)} ${p2y.toFixed(1)} Z"
          fill="${color}" stroke="${color}" stroke-width="10" stroke-linejoin="round"/>`;
}

function svg(opts) {
  const {
    bg, w = 1080, h = 1080,
    ringColor, ringOpacity,
    wordColor, ruleColor,
    subColor, subFont = "Montserrat-SemiBold",
    splitLine = false,
    circle = false,
  } = opts;

  const clip = circle
    ? `<clipPath id="clip"><circle cx="${w / 2}" cy="${h / 2}" r="${w / 2}"/></clipPath>`
    : "";
  const open = circle ? `<g clip-path="url(#clip)">` : "";
  const close = circle ? `</g>` : "";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>${defsCommon}${clip}</defs>
  ${open}
  <rect width="${w}" height="${h}" fill="${bg}"/>
  <rect width="${w}" height="${h}" fill="url(#glow)"/>
  ${coinRing(540, 452, 392, ringColor, ringOpacity, 7)}
  ${coinRing(540, 452, 356, ringColor, ringOpacity * 0.55, 3)}

  <!-- wordmark -->
  <text x="540" y="556" text-anchor="middle" font-family="Montserrat-Black"
        font-size="330" font-weight="900" letter-spacing="6" fill="${wordColor}"
        style="paint-order:stroke">RMF</text>

  ${growthArrow(ruleColor)}

  <!-- company name -->
  <text x="540" y="790" text-anchor="middle" font-family="${subFont}"
        font-size="58" font-weight="600" letter-spacing="5.5" fill="${subColor}">Riva Micro Finance</text>

  ${splitLine ? `<rect x="272" y="832" width="536" height="4" rx="2" fill="${subColor}" opacity="0.5"/>` : ""}
  ${close}
</svg>`;
}

const base = {
  /* A — primary: brand green gradient badge */
  "rmf-profile-logo": {
    bg: "url(#green)",
    ringColor: "#ffffff",
    ringOpacity: 0.16,
    wordColor: "#ffffff",
    ruleColor: GOLD,
    subColor: "#eafff6",
  },
  /* B — light version (white / mint) for light backgrounds & print */
  "rmf-profile-logo-light": {
    bg: "#f4faf7",
    ringColor: "#087f5b",
    ringOpacity: 0.18,
    wordColor: "#087f5b",
    ruleColor: GOLD_D,
    subColor: "#103c32",
  },
  /* C — dark premium version */
  "rmf-profile-logo-dark": {
    bg: "url(#deep)",
    ringColor: GOLD,
    ringOpacity: 0.3,
    wordColor: "#ffffff",
    ruleColor: GOLD,
    subColor: "#d8f2e5",
  },
  /* D — gold monogram on deep green */
  "rmf-profile-logo-gold": {
    bg: "url(#deep)",
    ringColor: "#ffffff",
    ringOpacity: 0.14,
    wordColor: GOLD,
    ruleColor: "#ffffff",
    subColor: "#ffffff",
  },
};

// build: square (whatsapp/facebook upload) + round-cropped avatar variant
const variants = {};
for (const [name, cfg] of Object.entries(base)) {
  variants[name] = svg(cfg);
  variants[`${name}-circle`] = svg({ ...cfg, circle: true });
}

for (const [name, s] of Object.entries(variants)) {
  for (const size of [1080, 512]) {
    const png = new Resvg(s, {
      fitTo: { mode: "width", value: size },
      font: { fontFiles, loadSystemFonts: false, defaultFontFamily: "Montserrat" },
      background: "rgba(0,0,0,0)",
    })
      .render()
      .asPng();
    const file = path.join(OUT, `${name}${size === 512 ? "-512" : ""}.png`);
    fs.writeFileSync(file, png);
    console.log("wrote", path.relative(process.cwd(), file), png.length, "bytes");
  }
  if (!name.endsWith("-circle")) {
    fs.writeFileSync(path.join(OUT, `${name}.svg`), s);
  }
}
