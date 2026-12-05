import * as THREE from "three";
import gsap from "gsap";
import { steps } from "./comic-story.js";
import { renderPanel } from "./panels.js";
import { renderOverlay } from "./overlays.js";
import { renderComic, animateComic } from "./comic.js";
import { setVoiceEnabled, isVoiceEnabled, playAnimalese } from "./voice.js";

const stage = document.getElementById("stage");
const canvas = document.getElementById("scene");
const phone = document.getElementById("phone");
const screen = document.getElementById("screen");
const chapterLabel = document.getElementById("chapter-label");
const stepCount = document.getElementById("step-count");
const progress = document.getElementById("progress");
const nextBtn = document.getElementById("next");
const backBtn = document.getElementById("back");
const cueToggle = document.getElementById("cue-toggle");
const voiceToggle = document.getElementById("voice-toggle");
const cueCard = document.getElementById("cue-card");
const cueKicker = document.getElementById("cue-kicker");
const cueTitle = document.getElementById("cue-title");
const cueText = document.getElementById("cue-text");
const intro = document.getElementById("intro");
const startBtn = document.getElementById("start");
const labelMaya = document.getElementById("label-maya");
const labelOmar = document.getElementById("label-omar");
const bubbleLayer = document.getElementById("bubble-layer");
const overlayLayer = document.getElementById("overlay-layer");
const ticket = document.getElementById("flight-ticket");

let current = -1;
let isAnimating = false;
let started = false;
let cueVisible = false;
let comicController = null;

/* ------------------------------------------------------------------ */
/* Three.js stage                                                      */
/* ------------------------------------------------------------------ */
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setSize(1920, 1080, false);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(35, 16 / 9, 0.1, 100);
const camState = { x: 0, y: 1.55, z: 9.6, tx: 0, ty: 0.15, tz: 0 };

function updateCamera() {
  camera.position.set(camState.x, camState.y, camState.z);
  camera.lookAt(camState.tx, camState.ty, camState.tz);
}
updateCamera();

function gradientTexture(stops) {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext("2d");
  const g = ctx.createLinearGradient(0, 0, 1024, 1024);
  stops.forEach(([offset, color]) => g.addColorStop(offset, color));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 1024);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function radialTexture(color, stops = [0.0, 0.55, 1.0]) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(stops[0], color);
  g.addColorStop(stops[1], "rgba(0,0,0,0)");
  g.addColorStop(stops[2], "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

// Wall
const wall = new THREE.Mesh(
  new THREE.PlaneGeometry(24, 14),
  new THREE.MeshBasicMaterial({
    map: gradientTexture([
      [0, "#f8f1e8"],
      [0.48, "#f4eee6"],
      [1, "#e9edf9"],
    ]),
  })
);
wall.position.set(0, 2.4, -3);
scene.add(wall);

// Floor
const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(24, 11),
  new THREE.MeshBasicMaterial({ color: "#efe3d3" })
);
floor.rotation.x = -Math.PI / 2;
floor.position.set(0, -1.35, 0.7);
scene.add(floor);

// A soft rug / stage band
const rug = new THREE.Mesh(
  new THREE.PlaneGeometry(10.5, 2.4),
  new THREE.MeshBasicMaterial({ color: "#e6d4c0", transparent: true, opacity: 0.72 })
);
rug.rotation.x = -Math.PI / 2;
rug.position.set(0, -1.335, 0.65);
scene.add(rug);

// Dashed path between the two characters
const pathPoints = [];
for (let i = 0; i <= 40; i += 1) {
  const t = i / 40;
  const x = -2.7 + t * 5.4;
  const z = 0.72 + Math.sin(t * Math.PI) * 0.18;
  pathPoints.push(new THREE.Vector3(x, -1.315, z));
}
const pathGeometry = new THREE.BufferGeometry().setFromPoints(pathPoints);
const pathLine = new THREE.Line(
  pathGeometry,
  new THREE.LineDashedMaterial({
    color: "#c9b8a6",
    dashSize: 0.13,
    gapSize: 0.11,
    transparent: true,
    opacity: 0.9,
  })
);
pathLine.computeLineDistances();
scene.add(pathLine);

// Café table
const tableGroup = new THREE.Group();
const tableTop = new THREE.Mesh(
  new THREE.CylinderGeometry(1.08, 1.08, 0.12, 48),
  new THREE.MeshBasicMaterial({ color: "#c98b5e" })
);
tableTop.position.set(-3.1, -0.72, 0.72);
const tableLeg = new THREE.Mesh(
  new THREE.CylinderGeometry(0.09, 0.11, 0.75, 24),
  new THREE.MeshBasicMaterial({ color: "#8b5b3f" })
);
tableLeg.position.set(-3.1, -1.1, 0.72);
const cup = new THREE.Mesh(
  new THREE.CylinderGeometry(0.13, 0.11, 0.18, 24),
  new THREE.MeshBasicMaterial({ color: "#f7f0e7" })
);
cup.position.set(-2.68, -0.58, 0.92);
const plate = new THREE.Mesh(
  new THREE.CylinderGeometry(0.32, 0.32, 0.035, 32),
  new THREE.MeshBasicMaterial({ color: "#f7f0e7" })
);
plate.position.set(-3.52, -0.65, 0.82);
tableGroup.add(tableTop, tableLeg, cup, plate);
scene.add(tableGroup);

// Restaurant counter
const counter = new THREE.Mesh(
  new THREE.BoxGeometry(2.4, 0.9, 1.0),
  new THREE.MeshBasicMaterial({ color: "#2b3a67" })
);
counter.position.set(3.1, -0.9, 0.55);
const counterTop = new THREE.Mesh(
  new THREE.BoxGeometry(2.6, 0.12, 1.1),
  new THREE.MeshBasicMaterial({ color: "#f3e9dd" })
);
counterTop.position.set(3.1, -0.42, 0.55);
const bowls = new THREE.Group();
for (let i = 0; i < 3; i += 1) {
  const bowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22 - i * 0.02, 0.18 - i * 0.02, 0.08, 24),
    new THREE.MeshBasicMaterial({ color: i === 1 ? "#e8a33d" : "#f7f0e7" })
  );
  bowl.position.set(3.55, -0.32 + i * 0.08, 0.55);
  bowls.add(bowl);
}
scene.add(counter, counterTop, bowls);

// Pendant lamps
function pendant(x) {
  const group = new THREE.Group();
  const cord = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.012, 1.25, 8),
    new THREE.MeshBasicMaterial({ color: "#2b3a67" })
  );
  cord.position.set(x, 2.95, -0.35);
  const shade = new THREE.Mesh(
    new THREE.ConeGeometry(0.38, 0.34, 32),
    new THREE.MeshBasicMaterial({ color: "#2944cc" })
  );
  shade.position.set(x, 2.28, -0.35);
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.075, 16, 16),
    new THREE.MeshBasicMaterial({ color: "#ffe2b8" })
  );
  bulb.position.set(x, 2.08, -0.35);
  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: radialTexture("rgba(255,226,184,0.65)"),
      transparent: true,
      depthWrite: false,
      opacity: 0.65,
    })
  );
  glow.position.set(x, 2.06, -0.35);
  glow.scale.set(1.7, 1.7, 1);
  group.add(cord, shade, bulb, glow);
  return group;
}
scene.add(pendant(-3.1), pendant(3.1));

// Plants
function plant(x) {
  const group = new THREE.Group();
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.26, 0.32, 0.46, 24),
    new THREE.MeshBasicMaterial({ color: "#b86b4c" })
  );
  pot.position.set(x, -1.12, -0.55);
  group.add(pot);
  const leafColors = ["#5fae6a", "#3f8f55", "#7cc487"];
  for (let i = 0; i < 7; i += 1) {
    const leaf = new THREE.Mesh(
      new THREE.SphereGeometry(0.22 + (i % 3) * 0.05, 16, 16),
      new THREE.MeshBasicMaterial({ color: leafColors[i % 3] })
    );
    const a = (i / 7) * Math.PI * 2;
    leaf.position.set(x + Math.cos(a) * 0.3, -0.62 + (i % 3) * 0.16, -0.55 + Math.sin(a) * 0.16);
    leaf.scale.set(0.75, 1.2, 0.75);
    group.add(leaf);
  }
  return group;
}
scene.add(plant(-4.7), plant(4.7));

/* ------------------------------------------------------------------ */
/* Characters                                                          */
/* ------------------------------------------------------------------ */
const loader = new THREE.TextureLoader();

function character({ svg, x, glowColor, shadow = true }) {
  const group = new THREE.Group();
  group.position.set(x, -1.15, 0.3);

  if (shadow) {
    const shadowSprite = new THREE.Mesh(
      new THREE.PlaneGeometry(2.3, 0.72),
      new THREE.MeshBasicMaterial({
        map: radialTexture("rgba(10,17,51,0.55)"),
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
      })
    );
    shadowSprite.rotation.x = -Math.PI / 2;
    shadowSprite.position.set(0, -0.19, 0.1);
    group.add(shadowSprite);
  }

  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: radialTexture(glowColor),
      transparent: true,
      depthWrite: false,
      opacity: 0.35,
    })
  );
  glow.position.set(0, 1.15, -1.35);
  glow.scale.set(5.4, 5.4, 1);
  group.add(glow);

  const texture = loader.load(svg);
  texture.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    alphaTest: 0.01,
  });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(1.25, 2.7, 1);
  sprite.position.set(0, 1.35, 0);
  group.add(sprite);

  scene.add(group);
  return { group, sprite, glow };
}

const maya = character({ svg: "/maya.svg", x: -4.3, glowColor: "rgba(217,130,91,0.55)" });
const omar = character({ svg: "/omar.svg", x: 4.3, glowColor: "rgba(51,85,255,0.45)" });
omar.group.visible = false;

// idle motion
gsap.to(maya.sprite.position, { y: 1.39, duration: 1.7, yoyo: true, repeat: -1, ease: "sine.inOut" });
gsap.to(omar.sprite.position, { y: 1.39, duration: 1.9, yoyo: true, repeat: -1, ease: "sine.inOut" });

/* ------------------------------------------------------------------ */
/* Panel / chrome                                                      */
/* ------------------------------------------------------------------ */
function renderProgress() {
  progress.innerHTML = steps
    .map((_, i) => `<i class="${i < current ? "done" : i === current ? "active" : ""}"></i>`)
    .join("");
}

function updateChrome(step) {
  chapterLabel.textContent = step.chapter;
  chapterLabel.style.visibility = step.scene === "comic" ? "hidden" : "visible";
  stepCount.textContent = `${String(current + 1).padStart(2, "0")} / ${String(steps.length).padStart(2, "0")}`;
  cueKicker.textContent = step.chapter;
  cueTitle.textContent = step.title;
  cueText.textContent = step.cue;
  renderProgress();
  nextBtn.innerHTML =
    current === steps.length - 1
      ? 'Restart <span aria-hidden="true">↺</span>'
      : 'Continue <span aria-hidden="true">→</span>';
  backBtn.disabled = current === 0;
  backBtn.style.opacity = current === 0 ? 0.35 : 1;
}

function setPanel(step, instant = false) {
  phone.classList.remove("phone--shot");
  screen.innerHTML = renderPanel(step.panel);
  if (!instant) {
    gsap.to(phone, { opacity: 1, duration: 0.4, ease: "power2.out" });
    gsap.fromTo(screen, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.35, ease: "power2.out" });
  } else {
    gsap.set(phone, { opacity: 1 });
    gsap.set(screen, { opacity: 1, y: 0 });
  }
}

function clearOverlay() {
  overlayLayer.classList.remove("visible");
  overlayLayer.innerHTML = "";
}

function setOverlay(step, instant = false) {
  overlayLayer.innerHTML = renderOverlay(step.overlay);
  overlayLayer.classList.add("visible");
  if (instant) {
    gsap.set(overlayLayer, { opacity: 1 });
    return;
  }
  gsap.fromTo(overlayLayer, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: "power2.out" });
  gsap.from(".ov-title", { y: 24, opacity: 0, duration: 0.5, ease: "power3.out", delay: 0.05 });
  gsap.from(".ov-sub", { y: 14, opacity: 0, duration: 0.45, ease: "power2.out", delay: 0.12 });
  gsap.from(".ov-card, .ov-step, .ov-stat, .ov-person, .ov-phase, .ov-horizon, .ov-loop-card, .ov-stack-card, .ov-service, .ov-point", {
    y: 22,
    opacity: 0,
    duration: 0.4,
    stagger: 0.07,
    ease: "power2.out",
    delay: 0.15,
  });
}

function setAppShot(step, instant = false) {
  phone.classList.add("phone--shot");
  screen.innerHTML = `<img class="app-shot" src="${step.appShot}" alt="" />`;
  if (!instant) {
    gsap.to(phone, { opacity: 1, duration: 0.45, ease: "power2.out" });
  } else {
    gsap.set(phone, { opacity: 1 });
  }
}

function hidePhone(instant = false) {
  phone.classList.remove("phone--shot");
  if (instant) {
    gsap.set(phone, { opacity: 0 });
  } else {
    gsap.to(phone, { opacity: 0, duration: 0.25 });
  }
}

function setCueVisible(value) {
  cueVisible = value;
  cueCard.classList.toggle("visible", cueVisible);
  cueCard.setAttribute("aria-hidden", String(!cueVisible));
}

/* ------------------------------------------------------------------ */
/* Character / camera direction                                        */
/* ------------------------------------------------------------------ */
function focusCamera(mode, instant = false) {
  const targets = {
    maya: { x: -0.65, z: 9.15 },
    omar: { x: 0.65, z: 9.15 },
    both: { x: 0, z: 9.6 },
    loop: { x: 0, z: 10.15 },
  };
  const target = targets[mode] || targets.both;
  if (instant) {
    gsap.killTweensOf(camState);
    camState.x = target.x;
    camState.z = target.z;
    updateCamera();
    return;
  }
  gsap.to(camState, {
    x: target.x,
    z: target.z,
    duration: 0.9,
    ease: "power2.inOut",
    onUpdate: updateCamera,
  });
}

function setGlow(character, active) {
  gsap.to(character.glow.material, {
    opacity: active ? 0.62 : 0.18,
    duration: 0.5,
    ease: "power2.out",
  });
}

function resetGestures(instant = false) {
  const duration = instant ? 0 : 0.3;
  gsap.to(maya.sprite.material, { rotation: 0, duration });
  gsap.to(maya.sprite.scale, { x: 1.25, y: 2.7, duration });
  gsap.to(omar.sprite.material, { rotation: 0, duration });
  gsap.to(omar.sprite.scale, { x: 1.25, y: 2.7, duration });
  gsap.to(omar.group.position, { y: -1.15, duration });
}

function setCharacters(step, instant = false) {
  if (step.scene !== "app") {
    maya.group.visible = false;
    omar.group.visible = false;
    gsap.to(labelMaya, { opacity: 0, duration: 0.2 });
    gsap.to(labelOmar, { opacity: 0, duration: 0.2 });
    return;
  }
  const showMaya = step.showMaya !== false;
  maya.group.visible = showMaya;
  if (showMaya) {
    gsap.to(labelMaya, { opacity: 1, duration: 0.35 });
  } else {
    gsap.to(labelMaya, { opacity: 0, duration: 0.2 });
  }
  resetGestures(instant);
  setGlow(maya, step.focus === "maya" || step.focus === "both" || step.focus === "loop");
  setGlow(omar, (step.showOmar && step.focus === "omar") || step.focus === "both" || step.focus === "loop");

  if (step.showOmar) {
    if (!omar.group.visible) {
      omar.group.visible = true;
      omar.group.position.x = 4.3;
      omar.sprite.material.opacity = 0;
    }
    if (instant) {
      omar.group.position.x = 3.1;
      omar.sprite.material.opacity = 1;
    } else {
      gsap.to(omar.group.position, { x: 3.1, duration: 0.7, ease: "power3.out" });
      gsap.to(omar.sprite.material, { opacity: 1, duration: 0.6 });
    }
    gsap.to(labelOmar, { opacity: 1, duration: 0.35 });
  } else {
    gsap.to(labelOmar, { opacity: 0, duration: 0.25 });
    if (instant) {
      omar.group.visible = false;
    } else {
      gsap.to(omar.sprite.material, {
        opacity: 0,
        duration: 0.35,
        onComplete: () => {
          omar.group.visible = false;
        },
      });
    }
  }

  if (step.id === "maya-arrives" && !instant) {
    maya.group.position.x = -4.3;
    gsap.to(maya.group.position, { x: -3.1, duration: 1.05, ease: "power3.out" });
  } else {
    maya.group.position.x = -3.1;
  }

  if (step.id === "maya-signs-in") {
    gsap.to(maya.sprite.material, { rotation: -0.035, duration: 0.45, yoyo: true, repeat: 1 });
    gsap.to(maya.sprite.scale, { x: 1.28, y: 2.76, duration: 0.45, yoyo: true, repeat: 1 });
  }
  if (step.id === "feed") {
    gsap.to(maya.sprite.material, { rotation: 0.025, duration: 0.35, yoyo: true, repeat: 1 });
  }
  if (step.id === "search" || step.id === "post") {
    gsap.to(maya.sprite.material, { rotation: -0.025, duration: 0.4, yoyo: true, repeat: 1 });
  }
  if (step.id === "chat") {
    gsap.to(maya.sprite.material, { rotation: -0.04, duration: 0.45, yoyo: true, repeat: 1 });
  }
  if (step.id === "reply") {
    gsap.to(omar.group.position, { y: -1.1, duration: 0.24, yoyo: true, repeat: 1, ease: "power2.inOut" });
    gsap.to(omar.sprite.material, { rotation: 0.025, duration: 0.4, yoyo: true, repeat: 1 });
  }
  if (step.id === "order") {
    gsap.to(maya.sprite.material, { rotation: -0.055, duration: 0.5, yoyo: true, repeat: 1 });
    gsap.to(maya.sprite.scale, { x: 1.28, y: 2.76, duration: 0.5, yoyo: true, repeat: 1 });
  }
  if (step.id === "accept") {
    gsap.to(omar.sprite.material, { rotation: 0.04, duration: 0.45, yoyo: true, repeat: 1 });
    gsap.to(omar.group.position, { y: -1.1, duration: 0.3, yoyo: true, repeat: 1 });
  }
  if (step.id === "health") {
    gsap.to(maya.sprite.material, { rotation: -0.03, duration: 0.45, yoyo: true, repeat: 1 });
  }
  if (step.id === "loop") {
    gsap.to(maya.sprite.scale, { x: 1.22, y: 2.64, duration: 0.6, yoyo: true, repeat: 1 });
    gsap.to(omar.sprite.scale, { x: 1.22, y: 2.64, duration: 0.6, yoyo: true, repeat: 1 });
  }
}

/* ------------------------------------------------------------------ */
/* Bubbles / ticket / panel accents                                    */
/* ------------------------------------------------------------------ */
function clearBubbles() {
  bubbleLayer.innerHTML = "";
}

function showBubble(bubble) {
  if (!bubble) return;
  const el = document.createElement("div");
  el.className = `bubble bubble-${bubble.side}`;
  el.innerHTML = `<div class="bubble-name">${bubble.name}</div>${bubble.text}`;
  bubbleLayer.appendChild(el);
  gsap.fromTo(
    el,
    { opacity: 0, y: 12, scale: 0.96 },
    { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: "back.out(1.6)" }
  );
}

function hideTicket() {
  gsap.killTweensOf(ticket);
  gsap.to(ticket, { opacity: 0, duration: 0.2 });
}

function flyTicket() {
  gsap.killTweensOf(ticket);
  gsap.set(ticket, { opacity: 0, x: 0, y: 0, rotation: -8 });
  const tl = gsap.timeline();
  tl.set(ticket, { opacity: 1 })
    .to(ticket, { x: 500, duration: 0.8, ease: "power1.inOut" }, 0)
    .to(ticket, { y: -170, duration: 0.4, ease: "power2.out" }, 0)
    .to(ticket, { x: 980, duration: 0.8, ease: "power1.inOut" }, 0.4)
    .to(ticket, { y: 0, duration: 0.4, ease: "power2.in" }, 0.8)
    .to(ticket, { rotation: 5, duration: 0.8, ease: "sine.inOut" }, 0);
}

function panelAccents(step) {
  if (step.panel === "order") {
    gsap.from(".p-success", { scale: 0.55, opacity: 0, duration: 0.45, ease: "back.out(1.8)" });
    gsap.from(".p-order-card", { y: 12, opacity: 0, duration: 0.4, delay: 0.15 });
  }
  if (step.panel === "queue") {
    gsap.from(".p-order-row", { y: 10, opacity: 0, duration: 0.35 });
    gsap.fromTo(
      ".p-btn-accepted",
      { scale: 1 },
      { scale: 0.97, duration: 0.16, yoyo: true, repeat: 1, delay: 0.25 }
    );
    gsap.from(".p-accepted", { opacity: 0, y: 8, duration: 0.35, delay: 0.45 });
  }
  if (step.panel === "health") {
    gsap.from(".p-ring", { scale: 0.82, opacity: 0, duration: 0.55, ease: "back.out(1.5)" });
    gsap.from(".p-logged", { y: 10, opacity: 0, duration: 0.35, delay: 0.2 });
  }
  if (step.panel === "loop") {
    gsap.from(".p-loop-item", { x: -10, opacity: 0, stagger: 0.08, duration: 0.3 });
  }
  if (step.panel === "chat-1" || step.panel === "chat-2") {
    gsap.from(".p-msg", { y: 8, opacity: 0, stagger: 0.08, duration: 0.3 });
  }
}

/* ------------------------------------------------------------------ */
/* Step flow                                                           */
/* ------------------------------------------------------------------ */
function goToStep(index, { instant = false } = {}) {
  if (index < 0 || index >= steps.length) return;
  current = index;
  const step = steps[index];

  clearBubbles();
  if (!step.ticket) hideTicket();

  updateChrome(step);

  if (step.scene === "comic") {
    comicController?.cancel();
    comicController = null;
    hidePhone(instant);
    clearOverlay();
    maya.group.visible = false;
    omar.group.visible = false;
    gsap.to(labelMaya, { opacity: 0, duration: 0.2 });
    gsap.to(labelOmar, { opacity: 0, duration: 0.2 });
    focusCamera("both", instant);
    overlayLayer.innerHTML = renderComic(step.comic);
    overlayLayer.classList.add("visible");
    gsap.set(overlayLayer, { opacity: 1 });
    comicController = animateComic(overlayLayer, {
      instant,
      onChar: (char) => {
        if (isVoiceEnabled()) playAnimalese(char);
      },
      onDone: () => {
        isAnimating = false;
        nextBtn.disabled = false;
      },
    });
    isAnimating = !instant;
    nextBtn.disabled = false;
    return;
  }

  if (step.scene === "overlay") {
    comicController?.cancel();
    comicController = null;
    hidePhone(instant);
    clearOverlay();
    setOverlay(step, instant);
    focusCamera("both", instant);
    setCharacters(step, instant);
    isAnimating = false;
    nextBtn.disabled = false;
    return;
  }

  clearOverlay();
  if (step.appShot) {
    setAppShot(step, instant);
  } else {
    setPanel(step, instant);
  }
  focusCamera(step.id === "loop" ? "loop" : step.focus, instant);
  setCharacters(step, instant);

  if (!instant) {
    showBubble(step.bubble);
    if (step.id === "order") {
      flyTicket();
      pathLine.material.color.set("#2944cc");
    } else {
      pathLine.material.color.set("#c9b8a6");
    }
    if (step.id === "accept") {
      gsap.to(ticket, { opacity: 0, duration: 0.4, delay: 0.9 });
    }
    isAnimating = true;
    nextBtn.disabled = true;
    const duration = step.id === "order" ? 1.75 : 0.7;
    gsap.delayedCall(duration, () => {
      isAnimating = false;
      nextBtn.disabled = false;
    });
  } else {
    isAnimating = false;
    nextBtn.disabled = false;
    if (step.id === "order" || step.id === "accept") {
      gsap.set(ticket, { opacity: step.id === "accept" ? 0 : 1, x: step.id === "accept" ? 980 : 500, y: step.id === "accept" ? 0 : -20, rotation: 0 });
    }
  }
}

function nextStep() {
  if (!started) {
    start();
    return;
  }
  if (comicController?.isTyping()) {
    comicController.finish();
    return;
  }
  if (isAnimating) return;
  if (current === steps.length - 1) {
    goToStep(0);
    return;
  }
  goToStep(current + 1);
}

function prevStep() {
  if (!started || isAnimating) return;
  comicController?.cancel();
  comicController = null;
  if (current > 0) goToStep(current - 1, { instant: true });
}

function start() {
  if (started) return;
  started = true;
  intro.classList.add("hidden");
  goToStep(0);
}

/* ------------------------------------------------------------------ */
/* Events / resize                                                     */
/* ------------------------------------------------------------------ */
nextBtn.addEventListener("click", nextStep);
backBtn.addEventListener("click", prevStep);
startBtn.addEventListener("click", start);
cueToggle.addEventListener("click", () => setCueVisible(!cueVisible));
voiceToggle.addEventListener("click", () => {
  const next = !isVoiceEnabled();
  setVoiceEnabled(next);
  voiceToggle.textContent = next ? "Voice on" : "Voice off";
});

window.addEventListener("keydown", (event) => {
  if (event.code === "Space" || event.code === "Enter" || event.code === "ArrowRight") {
    event.preventDefault();
    nextStep();
  }
  if (event.code === "ArrowLeft") {
    event.preventDefault();
    prevStep();
  }
  if (event.key.toLowerCase() === "c") {
    setCueVisible(!cueVisible);
  }
  if (event.key.toLowerCase() === "r") {
    goToStep(0);
  }
});

function resize() {
  const scale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
  stage.style.transform = `scale(${scale})`;
  stage.style.left = `${(window.innerWidth - 1920 * scale) / 2}px`;
  stage.style.top = `${(window.innerHeight - 1080 * scale) / 2}px`;
}

window.addEventListener("resize", resize);
resize();

function animate() {
  requestAnimationFrame(animate);
  updateCamera();
  renderer.render(scene, camera);
}
animate();

// Pre-render the first overlay behind the intro.
current = -1;
updateChrome(steps[0]);
if (steps[0].overlay) {
  overlayLayer.innerHTML = renderOverlay(steps[0].overlay);
  overlayLayer.classList.add("visible");
  gsap.set(overlayLayer, { opacity: 1 });
} else {
  overlayLayer.classList.remove("visible");
  overlayLayer.innerHTML = "";
}
gsap.set(phone, { opacity: 0 });
gsap.set(labelMaya, { opacity: 0 });
gsap.set(labelOmar, { opacity: 0 });
