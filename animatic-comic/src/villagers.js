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

  /* ---- Chapter 04: the team (names are 42 logins) ---- */
  yhossni: {
    name: "yhossni",
    role: "Product Owner",
    species: "lion",
    fur: "#EDB44E",
    fur2: "#FFE7B8",
    mane: "#B9652A",
    top: "#F7F3EA",
    jacket: "#1F2F6E",
    pants: "#C9A27A",
    shoe: "#6B3E26",
    acc: ["blazer"],
    tail: "lion",
    pitch: 0.8,
  },
  ataai: {
    name: "ataai",
    role: "Tech Lead",
    species: "monkey",
    fur: "#8A5A3B",
    fur2: "#F2D2AE",
    top: "#8A5A3B",
    sleeve: "#D83A34",
    vest: "#D83A34",
    pants: "#3355FF",
    sash: "#F2C14E",
    legs: "shorts",
    shoe: "#C9773F",
    acc: ["luffyvest", "strawhat"],
    tail: "monkey",
    pitch: 0.95,
  },
  motelti: {
    name: "motelti",
    role: "Project Manager",
    species: "leopard",
    fur: "#F2C14E",
    fur2: "#FFF3D6",
    spot: "#8A5A2B",
    top: "#E9785A",
    pants: "#E2CDA8",
    shoe: "#FFFFFF",
    legs: "baggy",
    sleeveW: 24,
    acc: ["baggy"],
    tail: "leopard",
    pitch: 1.0,
  },
  "mel-hamm": {
    name: "mel-hamm",
    role: "Social service",
    species: "wolf",
    fur: "#8F99B0",
    fur2: "#EEF1F7",
    top: "#FFFFFF",
    jacket: "#15182A",
    pants: "#15182A",
    shoe: "#05070F",
    acc: ["tux"],
    tail: "wolf",
    pitch: 0.82,
  },
  aamraouy: {
    name: "aamraouy",
    role: "Restaurant service",
    species: "squirrel",
    fur: "#C9773F",
    fur2: "#FBE6CF",
    top: "#3F6B4E",
    pants: "#1B2444",
    acc: ["watermelon", "keffiyeh"],
    tail: "squirrel",
    pitch: 1.18,
  },
  ghita: {
    name: "Ghita",
    role: "Food News 24",
    species: "gazelle",
    fur: "#D9A066",
    fur2: "#FFF4E6",
    top: "#FFFFFF",
    jacket: "#E0453A",
    acc: ["blazer"],
    pitch: 1.22,
  },

  /* ---- Chapter 04: TV viewers (background extras) ---- */
  nora: { name: "Nora", species: "cat", fur: "#C9CCD6", fur2: "#8E93A6", inner: "#F3A3A0", top: "#E8A33D", acc: [], pitch: 1.3 },
  ali: { name: "Ali", species: "dog", fur: "#6E4A33", fur2: "#3E2A1E", muzzle: "#E8C9A3", top: "#D9825B", acc: [], pitch: 0.8 },
  imane: { name: "Imane", species: "rabbit", fur: "#F3D9D2", fur2: "#E3BFB4", inner: "#F08F8A", top: "#2944CC", acc: [], pitch: 1.4 },
  salma: { name: "Salma", species: "sheep", fur: "#F3E2CF", fur2: "#C9A98C", wool: "#FFFDF8", top: "#5BAE7E", acc: [], pitch: 1.2 },
  yassine: { name: "Yassine", species: "bear", fur: "#5D4535", fur2: "#C9A98C", top: "#7FA2FF", acc: [], pitch: 0.7 },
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
    case "lion": {
      const mane = colors.mane || colors.fur;
      const ms = `stroke="${shade(mane, 0.3)}" stroke-width="3"`;
      const puffs = [];
      for (let i = 0; i < 16; i += 1) {
        const a = (i / 16) * Math.PI * 2;
        puffs.push(`<circle cx="${(100 + Math.cos(a) * 80).toFixed(1)}" cy="${(90 + Math.sin(a) * 62).toFixed(1)}" r="20"/>`);
      }
      return `
        <g fill="${mane}" ${ms}>${puffs.join("")}</g>
        <ellipse cx="100" cy="90" rx="82" ry="64" fill="${mane}"/>
        <circle cx="50" cy="40" r="17" fill="${colors.fur}" ${s}/>
        <circle cx="51" cy="42" r="9" fill="${colors.fur2}"/>
        <circle cx="150" cy="40" r="17" fill="${colors.fur}" ${s}/>
        <circle cx="149" cy="42" r="9" fill="${colors.fur2}"/>`;
    }
    case "monkey":
      return `
        <circle cx="22" cy="100" r="21" fill="${colors.fur}" ${s}/>
        <circle cx="24" cy="100" r="12" fill="${colors.fur2}"/>
        <circle cx="178" cy="100" r="21" fill="${colors.fur}" ${s}/>
        <circle cx="176" cy="100" r="12" fill="${colors.fur2}"/>`;
    case "leopard":
      return `
        <circle cx="46" cy="42" r="21" fill="${colors.fur}" ${s}/>
        <circle cx="47" cy="44" r="11" fill="${colors.fur2}"/>
        <circle cx="154" cy="42" r="21" fill="${colors.fur}" ${s}/>
        <circle cx="153" cy="44" r="11" fill="${colors.fur2}"/>`;
    case "wolf": {
      const outer = "M38 74 Q28 16 44 -8 Q72 16 92 44 Z";
      const inner = "M50 62 Q44 26 50 10 Q66 28 78 46 Z";
      const innerFill = colors.fur === "#FFFFFF" ? colors.inner : "#5E6680";
      return `
        <path d="${outer}" fill="${colors.fur}" ${s}/>
        <path d="${inner}" fill="${innerFill}"/>
        <path d="${mirrorX(outer)}" fill="${colors.fur}" ${s}/>
        <path d="${mirrorX(inner)}" fill="${innerFill}"/>`;
    }
    case "squirrel": {
      const outer = "M34 70 Q24 28 42 12 Q62 30 72 52 Z";
      const inner = "M42 60 Q36 34 46 24 Q58 38 64 52 Z";
      return `
        <path d="${outer}" fill="${colors.fur}" ${s}/>
        <path d="${inner}" fill="${colors.fur2}"/>
        <path d="M40 16 l-4 -12 M44 14 l2 -13 M38 20 l-10 -8" stroke="${colors.fur}" stroke-width="4" stroke-linecap="round"/>
        <path d="${mirrorX(outer)}" fill="${colors.fur}" ${s}/>
        <path d="${mirrorX(inner)}" fill="${colors.fur2}"/>
        <path d="${mirrorX("M40 16 L36 4 M44 14 L46 1 M38 20 L28 12")}" stroke="${colors.fur}" stroke-width="4" stroke-linecap="round"/>`;
    }
    case "gazelle": {
      const horn = "M82 38 Q66 -4 84 -44";
      const rings = [0, 1, 2, 3].map((i) => `<path d="M${70 + i * 1.5} ${18 - i * 14} l12 -2" />`).join("");
      return `
        <g stroke="#4A3426" stroke-width="11" fill="none" stroke-linecap="round">
          <path d="${horn}"/><path d="${mirrorX(horn)}"/>
        </g>
        <g stroke="#7A5A44" stroke-width="2.5" fill="none">${rings}<g transform="translate(200 0) scale(-1 1)">${rings}</g></g>
        <ellipse cx="24" cy="78" rx="28" ry="11" transform="rotate(-22 24 78)" fill="${colors.fur}" ${s}/>
        <ellipse cx="26" cy="78" rx="17" ry="5.5" transform="rotate(-22 26 78)" fill="${colors.fur2}"/>
        <ellipse cx="176" cy="78" rx="28" ry="11" transform="rotate(22 176 78)" fill="${colors.fur}" ${s}/>
        <ellipse cx="174" cy="78" rx="17" ry="5.5" transform="rotate(22 174 78)" fill="${colors.fur2}"/>`;
    }
    default:
      return "";
  }
}

/* Tails sit behind the body (in front of it when seen from the back). */
function tail(c) {
  const line = shade(c.fur, 0.28);
  switch (c.tail) {
    case "squirrel":
      return `
        <path d="M118 222 Q178 214 178 154 Q178 98 148 70 Q192 80 198 132 Q204 196 156 222 Q138 232 118 226 Z" fill="${c.fur}" stroke="${line}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M150 90 Q180 110 180 160 Q178 196 150 214" stroke="${c.fur2}" stroke-width="7" fill="none" stroke-linecap="round" opacity=".7"/>`;
    case "monkey":
      return `<path d="M118 214 Q172 222 170 180 Q168 148 146 154 Q130 160 140 176" stroke="${c.fur}" stroke-width="9" fill="none" stroke-linecap="round"/>`;
    case "lion":
      return `<path d="M118 214 Q166 228 172 194" stroke="${c.fur}" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="172" cy="188" r="10" fill="${c.mane}" stroke="${shade(c.mane, 0.3)}" stroke-width="2.5"/>`;
    case "leopard":
      return `<path d="M118 214 Q172 232 178 190 Q180 168 166 160" stroke="${c.fur}" stroke-width="11" fill="none" stroke-linecap="round"/><g fill="${c.spot}"><circle cx="146" cy="222" r="3"/><circle cx="168" cy="210" r="3"/><circle cx="177" cy="186" r="3"/><circle cx="168" cy="164" r="3.5"/></g>`;
    case "wolf":
      return `<path d="M118 208 Q170 200 184 154 Q190 200 152 224 Q134 232 118 224 Z" fill="${c.fur}" stroke="${line}" stroke-width="3" stroke-linejoin="round"/><path d="M184 154 Q186 176 176 190 Q172 172 184 154 Z" fill="${c.fur2}"/>`;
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
    case "monkey":
      return `<g fill="${c.fur2}"><circle cx="74" cy="98" r="31"/><circle cx="126" cy="98" r="31"/><ellipse cx="100" cy="128" rx="44" ry="30"/></g>`;
    case "leopard":
      return `<ellipse cx="100" cy="128" rx="40" ry="24" fill="${c.fur2}"/><g fill="${c.spot}" opacity=".85">${[
        [58, 50, 7], [90, 36, 6], [120, 40, 7], [148, 62, 6], [42, 78, 6], [160, 98, 6], [44, 118, 5], [156, 128, 6], [100, 52, 4], [72, 34, 4], [136, 30, 5],
      ]
        .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`)
        .join("")}</g>`;
    case "wolf":
      return `<ellipse cx="100" cy="134" rx="54" ry="30" fill="${c.fur2}"/><path d="M92 30 Q100 24 108 30 L104 78 Q100 82 96 78 Z" fill="${c.fur2}" opacity=".8"/>`;
    case "squirrel":
      return `<g fill="${c.fur2}"><ellipse cx="58" cy="126" rx="26" ry="18"/><ellipse cx="142" cy="126" rx="26" ry="18"/><ellipse cx="100" cy="128" rx="30" ry="22"/></g>`;
    case "gazelle":
      return `<path d="M90 26 Q100 22 110 26 L108 96 Q100 102 92 96 Z" fill="${c.fur2}"/><ellipse cx="100" cy="126" rx="30" ry="21" fill="${c.fur2}"/><path d="M40 108 Q52 116 60 132 M160 108 Q148 116 140 132" stroke="#6B4A33" stroke-width="5" fill="none" stroke-linecap="round" opacity=".55"/>`;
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
    case "lion":
      return `
        <ellipse cx="100" cy="121" rx="26" ry="18" fill="${c.fur2}"/>
        <path d="M89 106 Q100 101 111 106 Q105 117 100 118 Q95 117 89 106 Z" fill="#6B3A26"/>
        <g fill="#B98A4E"><circle cx="86" cy="124" r="2"/><circle cx="80" cy="130" r="2"/><circle cx="114" cy="124" r="2"/><circle cx="120" cy="130" r="2"/></g>`;
    case "monkey":
      return `<g fill="#4A2E1E"><ellipse cx="95" cy="113" rx="3" ry="4"/><ellipse cx="105" cy="113" rx="3" ry="4"/></g>`;
    case "leopard":
      return `
        <path d="M66 108 Q66 120 78 126 M134 108 Q134 120 122 126" stroke="#6B4A2B" stroke-width="3.5" fill="none" stroke-linecap="round"/>
        <path d="M92 108 L108 108 L100 117 Z" fill="#C7756A" stroke="#8A4A3F" stroke-width="2" stroke-linejoin="round"/>`;
    case "wolf":
      return `
        <ellipse cx="100" cy="122" rx="25" ry="17" fill="${c.fur2}"/>
        <ellipse cx="100" cy="111" rx="11" ry="7.5" fill="#1E2233"/>
        <ellipse cx="96" cy="108.5" rx="3.5" ry="2" fill="#FFFFFF" opacity=".6"/>`;
    case "squirrel":
      return `<ellipse cx="100" cy="112" rx="6.5" ry="5" fill="#4A2A1A"/>`;
    case "gazelle":
      return `<ellipse cx="100" cy="113" rx="9" ry="6" fill="#3A2620"/><ellipse cx="97" cy="111" rx="3" ry="1.6" fill="#FFFFFF" opacity=".5"/>`;
    default:
      return "";
  }
}

function mouthY(c) {
  if (c.species === "koala") return 134;
  if (["dog", "bear", "lion", "leopard", "monkey", "gazelle"].includes(c.species)) return 124;
  if (c.species === "wolf") return 126;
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
  if (c.acc.includes("strawhat")) {
    parts.push(`
      <g stroke="#B8913A" stroke-width="3" stroke-linejoin="round">
        <path d="M58 42 Q58 -6 100 -8 Q142 -6 142 42 Z" fill="#F3D27A"/>
        <ellipse cx="100" cy="42" rx="92" ry="17" fill="#F3D27A"/>
        <path d="M58 42 Q58 -6 100 -8 Q142 -6 142 42" fill="#F3D27A" stroke="none"/>
      </g>
      <path d="M59 26 Q100 18 141 26 L142 40 Q100 34 58 40 Z" fill="#D83A34"/>
      <path d="M20 46 Q100 64 180 46" stroke="#E0BE62" stroke-width="2.5" fill="none" opacity=".8"/>`);
  }
  if (c.acc.includes("watermelon")) {
    const seeds = [[78, 34], [96, 24], [114, 30], [130, 42], [88, 46], [106, 42], [70, 48]]
      .map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.6" ry="4" transform="rotate(20 ${x} ${y})"/>`)
      .join("");
    parts.push(`
      <path d="M50 58 Q100 -6 150 58 Q100 46 50 58 Z" fill="#E8505B" stroke="#A8323B" stroke-width="3" stroke-linejoin="round"/>
      <g fill="#1B1B1B">${seeds}</g>
      <path d="M50 58 Q100 46 150 58" stroke="#3E9B4F" stroke-width="9" fill="none" stroke-linecap="round"/>
      <path d="M52 55 Q100 43 148 55" stroke="#CFF0B0" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M142 54 Q166 48 180 60 Q160 66 142 62 Z" fill="#3E9B4F" stroke="#24602F" stroke-width="3" stroke-linejoin="round"/>
      <path d="M150 54 L154 62 M160 53 L164 62 M170 55 L172 62" stroke="#24602F" stroke-width="2.5"/>`);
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
  const sleeve = c.sleeve ?? c.jacket ?? (c.acc.includes("chefcoat") ? "#FFFFFF" : c.top);
  const line = shade(sleeve, 0.28);
  const w = c.sleeveW ?? 18;
  return `
    <g class="v-arm v-arm-${side}" transform="rotate(${angle} ${sx} ${sy})">
      <g class="v-arm-anim" style="transform-origin:${sx}px ${sy}px">
        <rect x="${sx - w / 2}" y="${sy - 6}" width="${w}" height="40" rx="${w / 2}" fill="${sleeve}" stroke="${line}" stroke-width="3"/>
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
  if (c.acc.includes("baggy")) {
    const big = "M56 224 Q50 176 70 156 Q86 146 100 146 Q114 146 130 156 Q150 176 144 224 Q100 232 56 224 Z";
    parts.push(`
      <path d="${big}" fill="${top}" stroke="${line}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M72 158 Q100 136 128 158 Q100 150 72 158 Z" fill="${shade(top, 0.2)}"/>
      <path d="M94 156 L92 178 M106 156 L108 178" stroke="#FFF4E6" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M78 196 L122 196 L118 214 L82 214 Z" fill="${shade(top, 0.12)}" stroke="${shade(top, 0.3)}" stroke-width="2.5" stroke-linejoin="round"/>
      <text x="100" y="190" text-anchor="middle" font-family="Bangers, sans-serif" font-size="13" fill="#FFF4E6">SPRINT</text>`);
  }
  if (c.acc.includes("blazer") || c.acc.includes("tux")) {
    const jacket = c.jacket;
    const jl = shade(jacket, 0.35);
    const left = "M66 216 Q60 178 74 158 Q84 150 92 149 L98 190 L94 221 Q78 221 66 216 Z";
    parts.push(`
      <g stroke="${jl}" stroke-width="3" stroke-linejoin="round" fill="${jacket}">
        <path d="${left}"/><path d="${mirrorX(left)}"/>
      </g>
      <g fill="${shade(jacket, c.acc.includes("tux") ? -0.6 : 0.18)}" opacity="${c.acc.includes("tux") ? 0.35 : 1}">
        <path d="M84 152 L92 149 L97 182 L86 168 Z"/><path d="${mirrorX("M84 152 L92 149 L97 182 L86 168 Z")}"/>
      </g>`);
    if (c.acc.includes("tux")) {
      parts.push(`
        <path d="M88 156 L100 152 L112 156 L112 164 L100 160 L88 164 Z" fill="#0A1133"/>
        <circle cx="100" cy="158" r="4" fill="#0A1133" stroke="#2A3050" stroke-width="1.5"/>
        <g fill="#C9CEDC"><circle cx="100" cy="176" r="2.2"/><circle cx="100" cy="190" r="2.2"/><circle cx="100" cy="204" r="2.2"/></g>
        <path d="M112 176 L124 172 L122 180 Z" fill="#E0453A"/>`);
    } else {
      parts.push(`<circle cx="96" cy="206" r="2.8" fill="${shade(jacket, 0.4)}"/>`);
    }
  }
  if (c.acc.includes("luffyvest")) {
    const vest = "M66 216 Q60 178 74 158 Q80 152 88 150 L90 216 Q78 220 66 216 Z";
    parts.push(`
      <path d="M86 158 Q100 168 114 158" stroke="${shade(c.fur, 0.3)}" stroke-width="2.5" fill="none" opacity=".6"/>
      <g fill="${c.vest}" stroke="${shade(c.vest, 0.3)}" stroke-width="3" stroke-linejoin="round">
        <path d="${vest}"/><path d="${mirrorX(vest)}"/>
      </g>
      <g fill="#F4EEE6"><circle cx="84" cy="178" r="2.5"/><circle cx="84" cy="194" r="2.5"/></g>
      <path d="M66 204 Q100 214 134 204 L134 216 Q100 226 66 216 Z" fill="${c.sash}" stroke="${shade(c.sash, 0.3)}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M126 210 L136 228 L128 230 Z" fill="${c.sash}" stroke="${shade(c.sash, 0.3)}" stroke-width="2.5" stroke-linejoin="round"/>`);
  }
  if (c.acc.includes("keffiyeh")) {
    const clipK = `kf${id}`;
    const band = "M66 154 Q100 178 134 154 L138 170 Q100 196 62 170 Z";
    const tail = "M110 176 L128 214 L114 220 L100 184 Z";
    const grid = [];
    for (let x = 56; x <= 144; x += 7) grid.push(`<path d="M${x} 140 l30 90 M${x + 30} 140 l-30 90"/>`);
    parts.push(`
      <clipPath id="${clipK}"><path d="${band}"/><path d="${tail}"/></clipPath>
      <g fill="#F7F3EA" stroke="#2A2A2A" stroke-width="2.5" stroke-linejoin="round"><path d="${tail}"/><path d="${band}"/></g>
      <g clip-path="url(#${clipK})" stroke="#2A2A2A" stroke-width="1.6" opacity=".75">${grid.join("")}</g>
      <path d="M66 156 Q100 180 134 156" stroke="#2A2A2A" stroke-width="3" fill="none"/>
      <path d="M114 220 l-1 8 M118 218 l-1 8 M122 216 l0 8 M126 214 l1 8" stroke="#2A2A2A" stroke-width="2" stroke-linecap="round"/>`);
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
  const pants = c.pants || "#1B2444";
  const shoe = c.shoe || "#0A1133";
  if (c.legs === "shorts") {
    const furLine = shade(c.fur, 0.28);
    return `
    <g class="v-legs">
      <rect x="81" y="214" width="14" height="24" rx="7" fill="${c.fur}" stroke="${furLine}" stroke-width="2.5"/>
      <rect x="105" y="214" width="14" height="24" rx="7" fill="${c.fur}" stroke="${furLine}" stroke-width="2.5"/>
      <rect x="74" y="202" width="26" height="20" rx="6" fill="${pants}" stroke="${shade(pants, 0.3)}" stroke-width="2.5"/>
      <rect x="100" y="202" width="26" height="20" rx="6" fill="${pants}" stroke="${shade(pants, 0.3)}" stroke-width="2.5"/>
      <path d="M75 218 L99 218 M101 218 L125 218" stroke="#FFFFFF" stroke-width="3" opacity=".55"/>
      <ellipse cx="88" cy="240" rx="14" ry="6" fill="${shoe}"/>
      <ellipse cx="112" cy="240" rx="14" ry="6" fill="${shoe}"/>
      <path d="M80 236 L96 236 M104 236 L120 236" stroke="${shade(shoe, 0.4)}" stroke-width="3" stroke-linecap="round"/>
    </g>`;
  }
  if (c.legs === "baggy") {
    return `
    <g class="v-legs">
      <path d="M72 206 L98 206 L100 236 L70 236 Z" fill="${pants}" stroke="${shade(pants, 0.25)}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M102 206 L128 206 L130 236 L100 236 Z" fill="${pants}" stroke="${shade(pants, 0.25)}" stroke-width="2.5" stroke-linejoin="round"/>
      <ellipse cx="85" cy="240" rx="16" ry="8" fill="${shoe}" stroke="#9AA3BF" stroke-width="2.5"/>
      <ellipse cx="115" cy="240" rx="16" ry="8" fill="${shoe}" stroke="#9AA3BF" stroke-width="2.5"/>
    </g>`;
  }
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
    case "mic":
      return `
        <g class="v-held">
          <rect x="95" y="166" width="10" height="34" rx="4" fill="#1B2444"/>
          <circle cx="100" cy="160" r="12" fill="#9AA3BF" stroke="#414C67" stroke-width="3"/>
          <path d="M92 156 L108 156 M90 162 L110 162" stroke="#414C67" stroke-width="1.6"/>
          <rect x="89" y="172" width="22" height="13" rx="2" fill="#E0453A" stroke="#8C2A23" stroke-width="2"/>
          <text x="100" y="182.5" text-anchor="middle" font-family="Bangers, sans-serif" font-size="10" fill="#FFFFFF">FN24</text>
        </g>`;
    case "clipboard":
      return `
        <g class="v-held">
          <rect x="78" y="156" width="44" height="54" rx="5" fill="#8A5A3B" stroke="#5A3A26" stroke-width="3"/>
          <rect x="83" y="164" width="34" height="41" rx="2" fill="#FFFFFF"/>
          <rect x="91" y="151" width="18" height="9" rx="3" fill="#9AA3BF" stroke="#414C67" stroke-width="2"/>
          <path d="M87 174 l3 3 6 -6 M87 186 l3 3 6 -6" stroke="#3E9B4F" stroke-width="2.5" fill="none" stroke-linecap="round"/>
          <path d="M99 175 L113 175 M99 187 L113 187 M88 198 L112 198" stroke="#9AA3BF" stroke-width="2.5"/>
        </g>`;
    case "ladle":
      return `
        <g class="v-held v-ladle">
          <rect x="96" y="132" width="8" height="70" rx="4" fill="#9AA3BF" stroke="#414C67" stroke-width="2.5"/>
          <path d="M84 200 Q100 224 116 200 Z" fill="#C9CEDC" stroke="#414C67" stroke-width="3" stroke-linejoin="round"/>
        </g>`;
    case "cloche":
      return `
        <g class="v-held">
          <ellipse cx="100" cy="198" rx="36" ry="8" fill="#FFFFFF" stroke="#9AA3BF" stroke-width="3"/>
          <path d="M70 196 Q70 160 100 158 Q130 160 130 196 Z" fill="#D7DCEA" stroke="#7A84A3" stroke-width="3" stroke-linejoin="round"/>
          <path d="M80 186 Q82 170 96 166" stroke="#FFFFFF" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/>
          <circle cx="100" cy="155" r="5" fill="#7A84A3"/>
        </g>`;
    case "magnifier":
      return `
        <g class="v-held">
          <rect x="96" y="186" width="8" height="26" rx="4" fill="#8A5A3B"/>
          <circle cx="100" cy="168" r="20" fill="#CFE6FF" fill-opacity=".55" stroke="#8A5A3B" stroke-width="6"/>
          <path d="M90 160 Q94 154 102 154" stroke="#FFFFFF" stroke-width="3" fill="none" stroke-linecap="round"/>
        </g>`;
    case "tablet":
      return `
        <g class="v-held">
          <rect x="78" y="158" width="44" height="52" rx="6" fill="#1B2444" stroke="#0A1133" stroke-width="3"/>
          <rect x="83" y="163" width="34" height="42" rx="3" fill="#3355FF"/>
          <path d="M88 192 L95 182 L101 188 L111 172" stroke="#FFFFFF" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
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
  const { mood = "neutral", pose = "idle", look, tilt = 0, fx = "", hold, back = false } = opts;
  if (back) return villagerBackSvg(c, opts);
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
    ${c.tail ? `<g class="v-tail">${tail(c)}</g>` : ""}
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

/**
 * Seen from behind (for over-the-shoulder shots): no face, no held item, the
 * tail in front of the body. Hats and manes stay, glasses do not.
 */
function villagerBackSvg(c, opts) {
  const { tilt = 0, pose = "idle" } = opts;
  const vid = uid();
  const [al, ar] = POSES[pose] || POSES.idle;
  const top = c.jacket || (c.acc.includes("chefcoat") ? "#FFFFFF" : c.top);
  const headLine = shade(c.fur, 0.28);
  const backCast = { ...c, acc: c.acc.filter((a) => a !== "glasses") };
  return `
<svg class="villager villager-back v-${c.species}" viewBox="0 -50 200 300" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <ellipse class="v-shadow" cx="100" cy="244" rx="56" ry="7" fill="#0A1133" opacity=".16"/>
  <g class="v-figure">
    ${legs(c)}
    <g class="v-body">
      ${arm({ ...c, sleeve: c.sleeve ?? top }, "l", al)}
      ${arm({ ...c, sleeve: c.sleeve ?? top }, "r", ar)}
      <path d="M66 216 Q60 178 74 158 Q86 148 100 148 Q114 148 126 158 Q140 178 134 216 Q100 224 66 216 Z" fill="${top}" stroke="${shade(top, 0.28)}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M100 160 L100 214" stroke="${shade(top, 0.25)}" stroke-width="2.5" opacity=".5"/>
    </g>
    ${c.tail ? `<g class="v-tail">${tail(c)}</g>` : ""}
    <g class="v-head-tilt" transform="rotate(${tilt} 100 150)">
      <g class="v-head">
        ${earsBack(c)}
        <ellipse cx="${HEAD.cx}" cy="${HEAD.cy}" rx="${HEAD.rx}" ry="${HEAD.ry}" fill="${c.fur}" stroke="${headLine}" stroke-width="3"/>
        <ellipse cx="100" cy="150" rx="40" ry="10" fill="${shade(c.fur, 0.12)}" opacity=".6"/>
        <ellipse cx="82" cy="58" rx="30" ry="14" fill="#FFFFFF" opacity=".22"/>
        ${earsFront(c)}
        ${headTop(backCast)}
      </g>
    </g>
  </g>
  <desc>${vid}</desc>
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
