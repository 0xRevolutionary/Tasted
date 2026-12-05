/*
 * Tasted villagers — original cozy animal characters drawn as inline SVG.
 *
 * Chibi proportions (huge round head, tiny body, stubby limbs, dot eyes) with
 * the Tasted palette. Every character is generated from parts so the same
 * figure can change mood, pose and held object from panel to panel.
 *
 *   villagerSvg("maya", { mood: "happy", pose: "phone" })
 *
 * viewBox is 0 -50 200 300 (2:3). Feet rest on y = 244.
 */

export const CAST = {
  maya: {
    name: "Maya",
    species: "cat",
    fur: "#F8DDBB",
    fur2: "#E9A464",
    inner: "#F3A3A0",
    top: "#D9825B",
    collar: "#F4EEE6",
    acc: ["bow"],
    accColor: "#3355FF",
    pitch: 1.3,
  },
  adam: {
    name: "Adam",
    species: "dog",
    fur: "#D9A672",
    fur2: "#8A5A3B",
    muzzle: "#FFF1DF",
    top: "#2944CC",
    acc: ["hoodie"],
    pitch: 0.86,
  },
  sara: {
    name: "Sara",
    species: "rabbit",
    fur: "#FBF7F2",
    fur2: "#EBD8CC",
    inner: "#F3A3A0",
    top: "#5BAE7E",
    collar: "#FFFFFF",
    acc: ["flower"],
    accColor: "#E8A33D",
    pitch: 1.42,
  },
  karim: {
    name: "Karim",
    species: "koala",
    fur: "#AEB6C8",
    fur2: "#EEF0F6",
    top: "#142266",
    stripe: "#F4EEE6",
    acc: ["glasses", "stripes"],
    pitch: 0.74,
  },
  omar: {
    name: "Omar",
    species: "bear",
    fur: "#A8744A",
    fur2: "#EAC9A0",
    top: "#2944CC",
    apron: "#F4EEE6",
    acc: ["bandana", "apron"],
    accColor: "#142266",
    pitch: 0.66,
  },
  hind: {
    name: "Hind",
    species: "sheep",
    fur: "#F3E2CF",
    fur2: "#C9A98C",
    wool: "#FFFDF8",
    top: "#FFFFFF",
    acc: ["chefhat", "chefcoat"],
    pitch: 1.16,
  },
  mehdi: {
    name: "Mehdi",
    species: "mouse",
    fur: "#D9D1CD",
    fur2: "#F1ECEA",
    inner: "#F4B1AC",
    top: "#7FA2FF",
    apron: "#F4EEE6",
    acc: ["cap", "apron"],
    accColor: "#2944CC",
    pitch: 1.06,
  },
};

let uidCounter = 0;
const uid = () => `v${(uidCounter += 1)}`;

function shade(hex, amount) {
  const n = parseInt(hex.slice(1), 16);
  const mix = (c) => Math.max(0, Math.min(255, Math.round(c * (1 - amount))));
  const r = mix((n >> 16) & 255);
  const g = mix((n >> 8) & 255);
  const b = mix(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

const mirrorX = (path) =>
  // Mirror an absolute-coordinate path around x = 100 (only M/L/Q/C/Z with x,y pairs).
  path.replace(/(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)/g, (_, x, y) => `${200 - Number(x)} ${y}`);

const HEAD = { cx: 100, cy: 94, rx: 74, ry: 66 };
const EYE_L = 70;
const EYE_R = 130;
const EYE_Y = 100;
const INK = "#2A1E1A";

/* ------------------------------------------------------------------ */
/* Species parts                                                       */
/* ------------------------------------------------------------------ */
function earsBack(c, colors = c) {
  const line = shade(colors.fur, 0.28);
  const s = `stroke="${line}" stroke-width="3" stroke-linejoin="round"`;
  switch (c.species) {
    case "cat": {
      const outer = "M40 74 Q34 30 50 14 Q70 24 90 46 Z";
      const inner = "M50 62 Q47 36 55 26 Q66 32 77 46 Z";
      return `
        <path d="${outer}" fill="${colors.fur}" ${s}/>
        <path d="${inner}" fill="${colors.inner}"/>
        <path d="${mirrorX(outer)}" fill="${colors.fur2 || colors.fur}" ${s}/>
        <path d="${mirrorX(inner)}" fill="${colors.inner}"/>`;
    }
    case "rabbit":
      return `
        <g transform="rotate(-12 74 10)">
          <ellipse cx="74" cy="4" rx="17" ry="48" fill="${colors.fur}" ${s}/>
          <ellipse cx="74" cy="8" rx="8" ry="34" fill="${colors.inner}"/>
        </g>
        <g transform="rotate(16 126 10)">
          <ellipse cx="126" cy="4" rx="17" ry="48" fill="${colors.fur}" ${s}/>
          <ellipse cx="126" cy="8" rx="8" ry="34" fill="${colors.inner}"/>
        </g>`;
    case "koala":
      return `
        <circle cx="34" cy="56" r="33" fill="${colors.fur}" ${s}/>
        <circle cx="36" cy="58" r="20" fill="${colors.fur2}"/>
        <circle cx="166" cy="56" r="33" fill="${colors.fur}" ${s}/>
        <circle cx="164" cy="58" r="20" fill="${colors.fur2}"/>`;
    case "bear":
      return `
        <circle cx="46" cy="42" r="22" fill="${colors.fur}" ${s}/>
        <circle cx="47" cy="44" r="12" fill="${colors.fur2}"/>
        <circle cx="154" cy="42" r="22" fill="${colors.fur}" ${s}/>
        <circle cx="153" cy="44" r="12" fill="${colors.fur2}"/>`;
    case "mouse":
      return `
        <circle cx="32" cy="48" r="36" fill="${colors.fur}" ${s}/>
        <circle cx="34" cy="50" r="23" fill="${colors.inner}"/>
        <circle cx="168" cy="48" r="36" fill="${colors.fur}" ${s}/>
        <circle cx="166" cy="50" r="23" fill="${colors.inner}"/>`;
    case "sheep":
      return `
        <ellipse cx="28" cy="104" rx="24" ry="11" transform="rotate(24 28 104)" fill="${colors.fur2}" ${s}/>
        <ellipse cx="172" cy="104" rx="24" ry="11" transform="rotate(-24 172 104)" fill="${colors.fur2}" ${s}/>`;
    default:
      return "";
  }
}

function earsFront(c) {
  if (c.species !== "dog") return "";
  const line = shade(c.fur2, 0.25);
  const ear = "M46 46 Q14 52 16 110 Q20 134 38 128 Q54 100 60 58 Z";
  return `
    <path d="${ear}" fill="${c.fur2}" stroke="${line}" stroke-width="3" stroke-linejoin="round"/>
    <path d="${mirrorX(ear)}" fill="${c.fur2}" stroke="${line}" stroke-width="3" stroke-linejoin="round"/>`;
}

function headMarkings(c) {
  switch (c.species) {
    case "cat":
      return `
        <ellipse cx="146" cy="50" rx="40" ry="30" fill="${c.fur2}"/>
        <path d="M92 30 Q96 44 92 52 M108 30 Q104 44 108 52" stroke="${c.fur2}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    case "koala":
      return `<ellipse cx="100" cy="128" rx="46" ry="26" fill="${c.fur2}" opacity=".7"/>`;
    case "mouse":
      return `<ellipse cx="100" cy="124" rx="40" ry="26" fill="${c.fur2}"/>`;
    case "rabbit":
      return `<ellipse cx="100" cy="122" rx="38" ry="24" fill="#FFFFFF" opacity=".9"/>`;
    default:
      return "";
  }
}

function snout(c) {
  const whiskers = (color) => `
    <g stroke="${color}" stroke-width="2.6" stroke-linecap="round" opacity=".7">
      <path d="M26 104 L50 110 M24 116 L50 117 M28 128 L51 123"/>
      <path d="${mirrorX("M26 104 L50 110 M24 116 L50 117 M28 128 L51 123")}"/>
    </g>`;
  switch (c.species) {
    case "cat":
      return `${whiskers(shade(c.fur, 0.45))}<path d="M94 109 L106 109 L100 116 Z" fill="${c.inner}" stroke="${shade(c.inner, 0.3)}" stroke-width="2" stroke-linejoin="round"/>`;
    case "dog":
      return `
        <ellipse cx="100" cy="120" rx="28" ry="19" fill="${c.muzzle}"/>
        <ellipse cx="100" cy="108" rx="11" ry="7.5" fill="#3A2620"/>
        <ellipse cx="96" cy="105.5" rx="3.5" ry="2" fill="#FFFFFF" opacity=".7"/>`;
    case "rabbit":
      return `<ellipse cx="100" cy="111" rx="6" ry="4.5" fill="${c.inner}" stroke="${shade(c.inner, 0.3)}" stroke-width="1.5"/>`;
    case "koala":
      return `
        <ellipse cx="100" cy="112" rx="14" ry="17" fill="#3D4458"/>
        <ellipse cx="95" cy="104" rx="4" ry="5" fill="#FFFFFF" opacity=".35"/>`;
    case "bear":
      return `
        <ellipse cx="100" cy="121" rx="26" ry="18" fill="${c.fur2}"/>
        <ellipse cx="100" cy="110" rx="11" ry="7.5" fill="#3A2620"/>
        <ellipse cx="96" cy="107.5" rx="3.5" ry="2" fill="#FFFFFF" opacity=".6"/>`;
    case "mouse":
      return `${whiskers(shade(c.fur, 0.45))}<circle cx="100" cy="111" r="6" fill="${c.inner}" stroke="${shade(c.inner, 0.3)}" stroke-width="1.5"/>`;
    case "sheep":
      return `<path d="M94 111 Q100 116 106 111" stroke="${shade(c.fur2, 0.3)}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    default:
      return "";
  }
}

function mouthY(c) {
  if (c.species === "koala") return 134;
  if (c.species === "dog" || c.species === "bear") return 124;
  return 121;
}

function headTop(c) {
  // Things that sit on top of the head (drawn after the face).
  const parts = [];
  if (c.species === "sheep") {
    const w = c.wool;
    const line = "#E2D6C4";
    const puffs = [
      [46, 54, 22], [68, 34, 24], [100, 26, 27], [132, 34, 24], [154, 54, 22],
      [32, 82, 17], [168, 82, 17],
    ];
    parts.push(
      `<g fill="${w}" stroke="${line}" stroke-width="3">${puffs
        .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`)
        .join("")}</g><g fill="${w}">${puffs
        .map(([x, y, r]) => `<circle cx="${x}" cy="${y + 3}" r="${r - 3}"/>`)
        .join("")}</g>`
    );
  }
  if (c.acc.includes("bow")) {
    parts.push(`
      <g transform="translate(140 34) rotate(18)">
        <path d="M0 0 L-22 -12 L-20 13 Z M0 0 L22 -12 L20 13 Z" fill="${c.accColor}" stroke="${shade(c.accColor, 0.3)}" stroke-width="2.5" stroke-linejoin="round"/>
        <circle r="6.5" fill="${shade(c.accColor, 0.12)}"/>
      </g>`);
  }
  if (c.acc.includes("flower")) {
    const petals = [0, 72, 144, 216, 288]
      .map((a) => `<circle cx="${Math.cos((a * Math.PI) / 180) * 9}" cy="${Math.sin((a * Math.PI) / 180) * 9}" r="7.5"/>`)
      .join("");
    parts.push(`
      <g transform="translate(122 46)">
        <g fill="${c.accColor}" stroke="${shade(c.accColor, 0.25)}" stroke-width="2">${petals}</g>
        <circle r="5.5" fill="#FFF4D6"/>
      </g>`);
  }
  if (c.acc.includes("bandana")) {
    parts.push(`
      <path d="M34 72 Q100 20 166 72 L162 54 Q100 6 38 54 Z" fill="${c.accColor}" stroke="${shade(c.accColor, 0.35)}" stroke-width="3" stroke-linejoin="round"/>
      <g fill="#F4EEE6" opacity=".9"><circle cx="70" cy="42" r="3"/><circle cx="100" cy="32" r="3"/><circle cx="130" cy="42" r="3"/><circle cx="86" cy="52" r="2.4"/><circle cx="116" cy="52" r="2.4"/></g>
      <path d="M160 58 Q182 50 190 64 Q178 66 170 72 Z M160 62 Q178 72 182 88 Q168 82 162 72 Z" fill="${c.accColor}" stroke="${shade(c.accColor, 0.35)}" stroke-width="2.5" stroke-linejoin="round"/>`);
  }
  if (c.acc.includes("chefhat")) {
    parts.push(`
      <g stroke="#D7DCEA" stroke-width="3">
        <circle cx="76" cy="-6" r="22" fill="#FFFFFF"/>
        <circle cx="124" cy="-6" r="22" fill="#FFFFFF"/>
        <circle cx="100" cy="-18" r="28" fill="#FFFFFF"/>
        <rect x="66" y="0" width="68" height="28" rx="6" fill="#FFFFFF"/>
      </g>
      <path d="M68 16 L132 16" stroke="#2944CC" stroke-width="4"/>`);
  }
  if (c.acc.includes("cap")) {
    parts.push(`
      <path d="M52 56 Q100 -4 148 56 Q100 44 52 56 Z" fill="${c.accColor}" stroke="${shade(c.accColor, 0.35)}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M58 52 Q36 50 26 62 Q44 64 60 60 Z" fill="${shade(c.accColor, 0.2)}" stroke="${shade(c.accColor, 0.4)}" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="100" cy="24" r="4" fill="#F4EEE6"/>
      <text x="100" y="50" text-anchor="middle" font-family="Bangers, sans-serif" font-size="15" fill="#F4EEE6">ATLAS</text>`);
  }
  if (c.acc.includes("glasses")) {
    parts.push(`
      <g fill="#FFFFFF" fill-opacity=".14" stroke="#0A1133" stroke-width="4">
        <circle cx="${EYE_L}" cy="${EYE_Y}" r="18"/>
        <circle cx="${EYE_R}" cy="${EYE_Y}" r="18"/>
      </g>
      <path d="M88 98 Q100 92 112 98" stroke="#0A1133" stroke-width="4" fill="none"/>
      <path d="M52 96 L40 92 M148 96 L160 92" stroke="#0A1133" stroke-width="4" stroke-linecap="round"/>`);
  }
  return parts.join("");
}

/* ------------------------------------------------------------------ */
/* Faces                                                               */
/* ------------------------------------------------------------------ */
function eyes(mood, look, c) {
  const [lx, ly] = look;
  const dark = INK;
  const brow = shade(c.species === "sheep" ? c.fur2 : c.fur, 0.6);
  const pair = (fn) => fn(EYE_L) + fn(EYE_R);
  const dot = (x, rx = 8.5, ry = 11) => `
    <ellipse cx="${x + lx}" cy="${EYE_Y + ly}" rx="${rx}" ry="${ry}" fill="${dark}"/>
    <circle cx="${x + lx + 3}" cy="${EYE_Y + ly - 4.5}" r="3.2" fill="#FFFFFF"/>`;
  const browPath = (d) => `<path d="${d}" stroke="${brow}" stroke-width="5" fill="none" stroke-linecap="round"/>`;

  switch (mood) {
    case "happy":
      return pair((x) => `<path d="M${x - 9} ${EYE_Y + 4} Q${x} ${EYE_Y - 8} ${x + 9} ${EYE_Y + 4}" stroke="${dark}" stroke-width="5.5" fill="none" stroke-linecap="round"/>`);
    case "excited":
      return pair(
        (x) => `
        <ellipse cx="${x + lx}" cy="${EYE_Y + ly}" rx="10.5" ry="13" fill="${dark}"/>
        <circle cx="${x + lx + 3.5}" cy="${EYE_Y + ly - 5}" r="4.2" fill="#FFFFFF"/>
        <circle cx="${x + lx - 3.5}" cy="${EYE_Y + ly + 5}" r="2.2" fill="#FFFFFF"/>`
      ) + `<path d="M156 66 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3 Z" fill="#E8A33D"/><path d="M40 70 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2 Z" fill="#E8A33D"/>`;
    case "frustrated":
      return (
        pair((x) => dot(x, 7.5, 9)) +
        browPath(`M${EYE_L - 14} ${EYE_Y - 22} L${EYE_L + 10} ${EYE_Y - 14}`) +
        browPath(`M${EYE_R + 14} ${EYE_Y - 22} L${EYE_R - 10} ${EYE_Y - 14}`)
      );
    case "bored":
    case "tired": {
      const lid = (x) => `
        <path d="M${x - 9} ${EYE_Y + 1} A9 10 0 0 0 ${x + 9} ${EYE_Y + 1} Z" fill="${dark}" transform="translate(${lx} ${ly})"/>
        <path d="M${x - 11} ${EYE_Y + 1} L${x + 11} ${EYE_Y + 1}" stroke="${dark}" stroke-width="4" stroke-linecap="round" transform="translate(${lx} ${ly})"/>`;
      const bags =
        mood === "tired"
          ? pair((x) => `<path d="M${x - 8} ${EYE_Y + 15} Q${x} ${EYE_Y + 19} ${x + 8} ${EYE_Y + 15}" stroke="${shade(c.fur, 0.3)}" stroke-width="3" fill="none" stroke-linecap="round"/>`)
          : "";
      return pair(lid) + bags;
    }
    case "sad":
      return (
        pair(
          (x) => `
          <ellipse cx="${x + lx}" cy="${EYE_Y + ly + 2}" rx="8.5" ry="10" fill="${dark}"/>
          <circle cx="${x + lx + 3}" cy="${EYE_Y + ly - 2}" r="3.8" fill="#FFFFFF"/>
          <circle cx="${x + lx - 3}" cy="${EYE_Y + ly + 6}" r="1.8" fill="#FFFFFF"/>`
        ) +
        browPath(`M${EYE_L - 12} ${EYE_Y - 14} L${EYE_L + 10} ${EYE_Y - 22}`) +
        browPath(`M${EYE_R + 12} ${EYE_Y - 14} L${EYE_R - 10} ${EYE_Y - 22}`)
      );
    case "surprised":
      return (
        pair(
          (x) => `
          <ellipse cx="${x}" cy="${EYE_Y}" rx="12" ry="14" fill="#FFFFFF" stroke="${dark}" stroke-width="3"/>
          <circle cx="${x + lx * 0.6}" cy="${EYE_Y + ly * 0.6}" r="5.5" fill="${dark}"/>`
        ) +
        browPath(`M${EYE_L - 12} ${EYE_Y - 26} Q${EYE_L} ${EYE_Y - 34} ${EYE_L + 12} ${EYE_Y - 26}`) +
        browPath(`M${EYE_R - 12} ${EYE_Y - 26} Q${EYE_R} ${EYE_Y - 34} ${EYE_R + 12} ${EYE_Y - 26}`)
      );
    case "dead":
      return pair(
        (x) => `<path d="M${x - 9} ${EYE_Y - 9} L${x + 9} ${EYE_Y + 9} M${x + 9} ${EYE_Y - 9} L${x - 9} ${EYE_Y + 9}" stroke="${dark}" stroke-width="5" stroke-linecap="round"/>`
      );
    case "determined":
      return (
        pair((x) => dot(x)) +
        browPath(`M${EYE_L - 12} ${EYE_Y - 20} L${EYE_L + 10} ${EYE_Y - 17}`) +
        browPath(`M${EYE_R + 12} ${EYE_Y - 20} L${EYE_R - 10} ${EYE_Y - 17}`)
      );
    default:
      return pair((x) => dot(x));
  }
}

function mouth(mood, c) {
  const y = mouthY(c);
  const ink = "#5A2626";
  const stroke = (d, w = 4.5) => `<path d="${d}" stroke="${ink}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const catW = `M88 ${y - 2} Q94 ${y + 5} 100 ${y - 2} Q106 ${y + 5} 112 ${y - 2}`;
  switch (mood) {
    case "happy":
    case "excited":
      return `
        <path d="M86 ${y - 3} Q100 ${y + 20} 114 ${y - 3} Z" fill="${ink}" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>
        <ellipse cx="100" cy="${y + 8}" rx="7" ry="4" fill="#E9787A"/>`;
    case "frustrated":
      return stroke(`M86 ${y + 4} Q93 ${y - 3} 100 ${y + 4} Q107 ${y + 11} 114 ${y + 4}`);
    case "bored":
      return stroke(`M91 ${y + 3} L109 ${y + 3}`);
    case "tired":
      return `<ellipse cx="100" cy="${y + 4}" rx="5" ry="4" fill="${ink}"/>`;
    case "sad":
      return stroke(`M89 ${y + 7} Q100 ${y - 2} 111 ${y + 7}`);
    case "surprised":
      return `<ellipse cx="100" cy="${y + 5}" rx="7" ry="9" fill="${ink}"/>`;
    case "dead":
      return `${stroke(`M90 ${y + 2} L110 ${y + 2}`)}<path d="M101 ${y + 2} q-1 12 6 12 q5 -1 3 -12 Z" fill="#E9787A" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/>`;
    case "determined":
      return stroke(`M90 ${y + 2} Q100 ${y + 7} 110 ${y + 2}`);
    default:
      return c.species === "cat" || c.species === "mouse" || c.species === "rabbit"
        ? stroke(catW, 4)
        : stroke(`M90 ${y} Q100 ${y + 8} 110 ${y}`);
  }
}

function talkMouth(c) {
  const y = mouthY(c);
  return `
    <ellipse cx="100" cy="${y + 4}" rx="8.5" ry="8" fill="#5A2626"/>
    <ellipse cx="100" cy="${y + 8}" rx="5.5" ry="3" fill="#E9787A"/>`;
}

function blush(mood) {
  const opacity = mood === "happy" || mood === "excited" ? 0.62 : mood === "dead" || mood === "tired" ? 0.15 : 0.4;
  return `
    <ellipse cx="50" cy="${EYE_Y + 18}" rx="12" ry="7" fill="#EE7F78" opacity="${opacity}"/>
    <ellipse cx="150" cy="${EYE_Y + 18}" rx="12" ry="7" fill="#EE7F78" opacity="${opacity}"/>`;
}

function moodFx(mood, fx) {
  const parts = [];
  if (mood === "frustrated" || fx === "vein") {
    parts.push(`<path d="M150 40 q6 -6 12 0 M150 40 q-6 6 0 12 M162 40 q6 6 0 12 M150 52 q6 6 12 0" stroke="#E0453A" stroke-width="4" fill="none" stroke-linecap="round" transform="translate(4 -6)"/>`);
  }
  if (fx === "sweat" || mood === "tired") {
    parts.push(`<path d="M34 60 Q24 76 30 84 Q38 90 44 82 Q46 72 34 60 Z" fill="#8FC7FF" stroke="#4E86D8" stroke-width="2.5"/>`);
  }
  if (fx === "tear") {
    parts.push(`<path d="M62 116 Q56 130 60 136 Q66 140 70 134 Q72 126 62 116 Z" fill="#8FC7FF" stroke="#4E86D8" stroke-width="2"/>`);
  }
  if (fx === "question") {
    parts.push(`<text x="170" y="10" font-family="Bangers, sans-serif" font-size="56" fill="#2944CC" stroke="#0A1133" stroke-width="2" transform="rotate(12 170 10)">?</text>`);
  }
  if (fx === "exclaim") {
    parts.push(`<text x="166" y="14" font-family="Bangers, sans-serif" font-size="60" fill="#E0453A" stroke="#0A1133" stroke-width="2" transform="rotate(10 166 14)">!</text>`);
  }
  if (fx === "heart") {
    parts.push(`<path d="M168 0 c-8 -12 -26 -4 -18 10 l18 18 l18 -18 c8 -14 -10 -22 -18 -10 Z" fill="#E0453A" stroke="#0A1133" stroke-width="2.5"/>`);
  }
  if (fx === "zzz") {
    parts.push(`<text x="150" y="14" font-family="Bangers, sans-serif" font-size="30" fill="#6B7690">z<tspan font-size="22" dy="-12">z</tspan><tspan font-size="16" dy="-10">z</tspan></text>`);
  }
  return parts.join("");
}

/* ------------------------------------------------------------------ */
/* Body                                                                */
/* ------------------------------------------------------------------ */
const SHOULDER_L = [74, 164];
const SHOULDER_R = [126, 164];

const POSES = {
  idle: [12, -12],
  phone: [-30, 30],
  hold: [-30, 30],
  shrug: [70, -70],
  point: [12, -98],
  wave: [12, -114],
  cheer: [116, -116],
  sprawl: [80, -80],
  hip: [32, -32],
};

function arm(c, side, angle, extra = "") {
  const [sx, sy] = side === "l" ? SHOULDER_L : SHOULDER_R;
  const sleeve = c.acc.includes("chefcoat") ? "#FFFFFF" : c.top;
  const line = shade(sleeve, 0.28);
  return `
    <g class="v-arm v-arm-${side}" transform="rotate(${angle} ${sx} ${sy})">
      <g class="v-arm-anim" style="transform-origin:${sx}px ${sy}px">
        <rect x="${sx - 9}" y="${sy - 6}" width="18" height="40" rx="9" fill="${sleeve}" stroke="${line}" stroke-width="3"/>
        <circle cx="${sx}" cy="${sy + 37}" r="10" fill="${c.fur}" stroke="${shade(c.fur, 0.28)}" stroke-width="3"/>
        ${extra}
      </g>
    </g>`;
}

function torso(c, id) {
  const top = c.acc.includes("chefcoat") ? "#FFFFFF" : c.top;
  const line = shade(top, 0.28);
  const path = "M66 216 Q60 178 74 158 Q86 148 100 148 Q114 148 126 158 Q140 178 134 216 Q100 224 66 216 Z";
  const parts = [`<path d="${path}" fill="${top}" stroke="${line}" stroke-width="3" stroke-linejoin="round"/>`];
  const clip = `tc${id}`;
  parts.push(`<clipPath id="${clip}"><path d="${path}"/></clipPath>`);

  if (c.acc.includes("stripes")) {
    parts.push(`<g clip-path="url(#${clip})" fill="${c.stripe}" opacity=".9"><rect x="50" y="176" width="100" height="8"/><rect x="50" y="194" width="100" height="8"/></g>`);
  }
  if (c.collar) {
    parts.push(`<path d="M82 152 L100 168 L118 152 Q100 160 82 152 Z" fill="${c.collar}" stroke="${shade(c.collar, 0.2)}" stroke-width="2.5" stroke-linejoin="round"/>`);
  }
  if (c.acc.includes("hoodie")) {
    parts.push(`
      <path d="M70 160 Q100 140 130 160 Q100 152 70 160 Z" fill="${shade(top, 0.22)}"/>
      <path d="M92 158 L90 182 M108 158 L110 182" stroke="#F4EEE6" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M80 202 Q100 192 120 202" stroke="${shade(top, 0.3)}" stroke-width="3" fill="none" stroke-linecap="round"/>`);
  }
  if (c.acc.includes("apron")) {
    parts.push(`
      <g clip-path="url(#${clip})">
        <path d="M78 164 L122 164 L130 224 L70 224 Z" fill="${c.apron}" stroke="${shade(c.apron, 0.18)}" stroke-width="2.5"/>
        <rect x="88" y="186" width="24" height="14" rx="3" fill="none" stroke="${shade(c.apron, 0.22)}" stroke-width="2.5"/>
      </g>
      <path d="M80 165 L86 150 M120 165 L114 150" stroke="${shade(c.apron, 0.22)}" stroke-width="3.5" stroke-linecap="round"/>`);
  }
  if (c.acc.includes("chefcoat")) {
    parts.push(`
      <path d="M100 150 L100 218" stroke="#D7DCEA" stroke-width="3"/>
      <g fill="#2944CC"><circle cx="90" cy="172" r="3.5"/><circle cx="90" cy="192" r="3.5"/><circle cx="110" cy="172" r="3.5"/><circle cx="110" cy="192" r="3.5"/></g>
      <path d="M80 152 Q100 162 120 152" stroke="#2944CC" stroke-width="4" fill="none"/>`);
  }
  return parts.join("");
}

function legs(c) {
  const pants = "#1B2444";
  const shoe = "#0A1133";
  return `
    <g class="v-legs">
      <rect x="77" y="206" width="20" height="32" rx="10" fill="${pants}"/>
      <rect x="103" y="206" width="20" height="32" rx="10" fill="${pants}"/>
      <ellipse cx="85" cy="239" rx="15" ry="8" fill="${shoe}"/>
      <ellipse cx="115" cy="239" rx="15" ry="8" fill="${shoe}"/>
      <ellipse cx="81" cy="236" rx="5" ry="2.4" fill="#FFFFFF" opacity=".25"/>
      <ellipse cx="111" cy="236" rx="5" ry="2.4" fill="#FFFFFF" opacity=".25"/>
    </g>`;
}

function heldItem(hold) {
  switch (hold) {
    case "phone":
      return `
        <g class="v-held v-phone">
          <ellipse cx="100" cy="176" rx="34" ry="22" fill="#9FD3FF" opacity=".28" class="v-phone-glow"/>
          <rect x="85" y="160" width="30" height="48" rx="7" fill="#1B2444" stroke="#0A1133" stroke-width="3"/>
          <circle cx="93" cy="168" r="3" fill="#4B5578"/>
          <rect x="88" y="196" width="24" height="4" rx="2" fill="#3355FF" opacity=".55"/>
        </g>`;
    case "bowl":
      return `
        <g class="v-held v-bowl">
          <path d="M70 176 Q100 222 130 176 Z" fill="#2944CC" stroke="#142266" stroke-width="3" stroke-linejoin="round"/>
          <ellipse cx="100" cy="176" rx="30" ry="8" fill="#F2B66A" stroke="#142266" stroke-width="3"/>
          <path d="M82 176 q4 -4 8 0 t8 0 t8 0 t8 0" stroke="#FCE7A8" stroke-width="3" fill="none"/>
          <ellipse cx="112" cy="173" rx="7" ry="5" fill="#FFFFFF" stroke="#E8C27A" stroke-width="1.5"/>
          <circle cx="112" cy="173" r="2.8" fill="#F0A93A"/>
          <path d="M86 196 L114 196" stroke="#F4EEE6" stroke-width="2.5" opacity=".7"/>
        </g>`;
    case "popcorn":
      return `
        <g class="v-held">
          <circle cx="90" cy="164" r="8" fill="#FFF4D6"/><circle cx="102" cy="160" r="9" fill="#FFF4D6"/><circle cx="112" cy="166" r="8" fill="#FFF4D6"/>
          <path d="M82 166 L118 166 L112 206 L88 206 Z" fill="#FFFFFF" stroke="#C7372F" stroke-width="3" stroke-linejoin="round"/>
          <path d="M92 168 L94 204 M106 168 L104 204" stroke="#E0453A" stroke-width="5"/>
        </g>`;
    default:
      return "";
  }
}

/* ------------------------------------------------------------------ */
/* Public API                                                          */
/* ------------------------------------------------------------------ */
export function villagerSvg(id, opts = {}) {
  const c = CAST[id];
  if (!c) return "";
  const { mood = "neutral", pose = "idle", look, tilt = 0, fx = "", hold } = opts;
  const vid = uid();
  const held = hold ?? (pose === "phone" ? "phone" : pose === "hold" ? "bowl" : "");
  const holding = Boolean(held);
  const gazeDefault = pose === "phone" ? [0, 4] : [0, 0];
  const gaze =
    look === "down" ? [0, 5] : look === "left" ? [-4, 1] : look === "right" ? [4, 1] : look === "up" ? [1, -4] : gazeDefault;

  const [al, ar] = POSES[holding ? "phone" : pose] || POSES.idle;
  const paw = (x, y) => `<circle cx="${x}" cy="${y}" r="10" fill="${c.fur}" stroke="${shade(c.fur, 0.28)}" stroke-width="3"/>`;
  const pointer = pose === "point" ? `<rect x="${SHOULDER_R[0] - 3}" y="${SHOULDER_R[1] + 40}" width="7" height="16" rx="3.5" fill="${c.fur}" stroke="${shade(c.fur, 0.28)}" stroke-width="2.5"/>` : "";
  const headLine = shade(c.fur, 0.28);
  const noBlink = ["happy", "dead", "bored", "tired"].includes(mood) ? " no-blink" : "";

  return `
<svg class="villager v-${c.species} pose-${pose} mood-${mood}${noBlink}" viewBox="0 -50 200 300" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <ellipse class="v-shadow" cx="100" cy="244" rx="56" ry="7" fill="#0A1133" opacity=".16"/>
  <g class="v-figure">
    ${legs(c)}
    <g class="v-body">
      ${arm(c, "l", al)}
      ${arm(c, "r", ar, pointer)}
      ${torso(c, vid)}
      ${holding ? heldItem(held) + paw(86, 188) + paw(114, 188) : ""}
    </g>
    <g class="v-head-tilt" transform="rotate(${tilt} 100 150)">
      <g class="v-head">
        ${earsBack(c)}
        <clipPath id="hc${vid}"><ellipse cx="${HEAD.cx}" cy="${HEAD.cy}" rx="${HEAD.rx}" ry="${HEAD.ry}"/></clipPath>
        <ellipse cx="${HEAD.cx}" cy="${HEAD.cy}" rx="${HEAD.rx}" ry="${HEAD.ry}" fill="${c.fur}" stroke="${headLine}" stroke-width="3"/>
        <g clip-path="url(#hc${vid})">${headMarkings(c)}</g>
        <ellipse cx="78" cy="56" rx="30" ry="14" fill="#FFFFFF" opacity=".28"/>
        ${earsFront(c)}
        ${blush(mood)}
        ${snout(c)}
        <g class="v-eyes" style="transform-origin:100px ${EYE_Y}px">${eyes(mood, gaze, c)}</g>
        <g class="v-mouth">${mouth(mood, c)}</g>
        <g class="v-mouth-talk">${talkMouth(c)}</g>
        ${headTop(c)}
        ${moodFx(mood, fx)}
      </g>
    </g>
  </g>
</svg>`;
}

/** A little ghost that floats out of a fallen villager, wearing their ears. */
export function ghostSvg(id) {
  const c = CAST[id];
  if (!c) return "";
  const white = { ...c, fur: "#FFFFFF", fur2: "#F1F4FF", inner: "#F6E4EC" };
  const ears = c.species === "dog" ? "" : earsBack(c, white);
  return `
<svg class="ghost" viewBox="0 -50 200 300" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <ellipse cx="100" cy="-26" rx="40" ry="10" fill="none" stroke="#E8A33D" stroke-width="7"/>
  <g opacity=".92">
    ${ears}
    <path d="M26 100 Q26 28 100 28 Q174 28 174 100 L174 214 Q160 200 146 214 Q132 228 118 214 Q104 200 90 214 Q76 228 62 214 Q48 200 26 214 Z" fill="#FFFFFF" stroke="#C9D3F2" stroke-width="4" stroke-linejoin="round"/>
    <path d="M56 100 Q66 90 76 100 M124 100 Q134 90 144 100" stroke="#2A1E1A" stroke-width="5" fill="none" stroke-linecap="round"/>
    <ellipse cx="100" cy="128" rx="7" ry="8" fill="#2A1E1A"/>
    <ellipse cx="54" cy="118" rx="12" ry="7" fill="#EE7F78" opacity=".45"/>
    <ellipse cx="146" cy="118" rx="12" ry="7" fill="#EE7F78" opacity=".45"/>
  </g>
</svg>`;
}

export function castName(id) {
  return CAST[id]?.name ?? id;
}

export function castIdFromName(name) {
  const key = String(name || "").toLowerCase();
  return CAST[key] ? key : null;
}
