import gsap from "gsap";
import { steps } from "./comic-story.js";
import { renderComic, renderCover, animateComic, layoutBubbles } from "./comic.js";
import { setVoiceEnabled, isVoiceEnabled, playAnimalese, playSfx } from "./voice.js";

const stage = document.getElementById("stage");
const book = document.getElementById("book");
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

const TURN_SECONDS = 1.05;

let current = -1; // -1 = cover
let started = false;
let cueVisible = false;
let turning = false;
let comicController = null;

/* ------------------------------------------------------------------ */
/* Pages                                                               */
/* ------------------------------------------------------------------ */
function makePage(index) {
  const page = document.createElement("article");
  page.className = index < 0 ? "comic-page comic-cover" : "comic-page";
  page.dataset.index = String(index);
  page.innerHTML =
    index < 0 ? renderCover() : renderComic(steps[index].comic, { pageNo: index + 1, total: steps.length });
  const back = document.createElement("div");
  back.className = "page-back";
  back.innerHTML = '<div class="page-back-mark">Tasted Comics</div>';
  page.appendChild(back);
  const shade = document.createElement("div");
  shade.className = "page-shade";
  page.appendChild(shade);
  return page;
}

function currentPage() {
  return book.querySelector(".comic-page.is-current");
}

function wireCover(page) {
  page.querySelector("#start")?.addEventListener("click", (event) => {
    event.stopPropagation();
    start();
  });
}

/* ------------------------------------------------------------------ */
/* Chrome                                                              */
/* ------------------------------------------------------------------ */
function renderProgress() {
  progress.innerHTML = steps
    .map((step, i) => {
      const state = i < current ? "done" : i === current ? "active" : "";
      const chapterStart = i > 0 && steps[i - 1].chapter !== step.chapter ? " gap" : "";
      return `<i class="${state}${chapterStart}" title="${step.title}"></i>`;
    })
    .join("");
}

function updateChrome() {
  if (current < 0) {
    stepCount.textContent = "Cover";
    cueKicker.textContent = "Tasted Comics · Issue 01";
    cueTitle.textContent = "What should we eat?";
    cueText.textContent = "Three chapters: the couch, the kitchen, the bridge. Each page pauses for you.";
  } else {
    const step = steps[current];
    stepCount.textContent = `Page ${String(current + 1).padStart(2, "0")} / ${String(steps.length).padStart(2, "0")}`;
    cueKicker.textContent = step.chapter;
    cueTitle.textContent = step.title;
    cueText.textContent = step.cue;
  }
  renderProgress();
  nextBtn.innerHTML = current === steps.length - 1 ? "Restart ↺" : current < 0 ? "Open ▶" : "Continue ▶";
  backBtn.disabled = current <= 0;
}

function setCueVisible(value) {
  cueVisible = value;
  cueCard.classList.toggle("visible", cueVisible);
  cueCard.setAttribute("aria-hidden", String(!cueVisible));
}

/* ------------------------------------------------------------------ */
/* Page turning                                                        */
/* ------------------------------------------------------------------ */
function playPage(page, index, { instant = false, delay = 0 } = {}) {
  comicController?.cancel();
  const step = steps[index];
  const chapterStart = index === 0 || steps[index - 1].chapter !== step.chapter;
  if (chapterStart && !instant) {
    const title = page.querySelector(".comic-head");
    gsap.fromTo(
      title,
      { scale: 1.9, opacity: 0, transformOrigin: "0% 50%" },
      { scale: 1, opacity: 1, duration: 0.5, ease: "power4.in", delay: delay / 1000 + 0.05, onComplete: () => playSfx("thud") }
    );
  }
  comicController = animateComic(page, {
    instant,
    delay: delay + (chapterStart && !instant ? 420 : 0),
    onChar: (char, speaker) => playAnimalese(char, speaker),
    onSfx: (name) => playSfx(name),
  });
}

/**
 * Turns from the current page to `index`. Forward: the current page lifts off
 * the left spine and flips over. Backward: the previous page flips back in.
 */
function goToStep(index, { instant = false, direction } = {}) {
  if (index < -1 || index >= steps.length) return;
  const from = currentPage();
  const dir = direction ?? (index > current ? 1 : -1);
  comicController?.cancel();
  comicController = null;
  current = index;
  updateChrome();

  const page = makePage(index);
  if (index < 0) wireCover(page);

  if (!from || instant) {
    book.innerHTML = "";
    book.appendChild(page);
    page.classList.add("is-current");
    layoutBubbles(page);
    if (index >= 0) playPage(page, index, { instant });
    return;
  }

  turning = true;
  playSfx("page");

  if (dir > 0) {
    // New page waits underneath; the old one flips away.
    book.insertBefore(page, from);
    page.classList.add("is-current");
    from.classList.remove("is-current");
    from.classList.add("is-turning");
    layoutBubbles(page);
    if (index >= 0) playPage(page, index, { delay: 520 });
    const under = page.querySelector(".page-shade");
    gsap.fromTo(under, { opacity: 0.55 }, { opacity: 0, duration: TURN_SECONDS, ease: "power2.in" });
    gsap
      .timeline({
        onComplete: () => {
          from.remove();
          turning = false;
        },
      })
      .to(from, { rotationY: -178, duration: TURN_SECONDS, ease: "power2.inOut", transformOrigin: "0% 50%" }, 0)
      .to(from, { z: 60, duration: TURN_SECONDS / 2, ease: "power1.out", yoyo: true, repeat: 1 }, 0)
      .fromTo(from.querySelector(".page-shade"), { opacity: 0 }, { opacity: 0.5, duration: TURN_SECONDS * 0.55, ease: "power1.in" }, 0);
  } else {
    // Previous page flips back over the current one, already filled in.
    book.appendChild(page);
    page.classList.add("is-current", "is-turning");
    from.classList.remove("is-current");
    layoutBubbles(page);
    if (index >= 0) playPage(page, index, { instant: true });
    gsap.set(page, { rotationY: -178, transformOrigin: "0% 50%" });
    const under = from.querySelector(".page-shade");
    gsap.fromTo(under, { opacity: 0 }, { opacity: 0.5, duration: TURN_SECONDS, ease: "power2.in" });
    gsap
      .timeline({
        onComplete: () => {
          from.remove();
          page.classList.remove("is-turning");
          gsap.set(page, { clearProps: "transform" });
          turning = false;
        },
      })
      .to(page, { rotationY: 0, duration: TURN_SECONDS, ease: "power2.inOut" }, 0)
      .to(page, { z: 60, duration: TURN_SECONDS / 2, ease: "power1.out", yoyo: true, repeat: 1 }, 0)
      .fromTo(page.querySelector(".page-shade"), { opacity: 0.5 }, { opacity: 0, duration: TURN_SECONDS * 0.6, ease: "power1.out", delay: TURN_SECONDS * 0.4 }, 0);
  }
}

/* ------------------------------------------------------------------ */
/* Flow                                                                */
/* ------------------------------------------------------------------ */
function nextStep() {
  if (!started) {
    start();
    return;
  }
  if (turning) return;
  if (comicController?.isTyping()) {
    comicController.finish();
    return;
  }
  if (current === steps.length - 1) {
    goToStep(0, { direction: 1 });
    return;
  }
  goToStep(current + 1);
}

function prevStep() {
  if (!started || turning || current <= 0) return;
  goToStep(current - 1);
}

function restart() {
  if (!started || turning) return;
  goToStep(0, { direction: 1 });
}

function start() {
  if (started) return;
  started = true;
  goToStep(0, { direction: 1 });
}

/* ------------------------------------------------------------------ */
/* Events / resize                                                     */
/* ------------------------------------------------------------------ */
nextBtn.addEventListener("click", nextStep);
backBtn.addEventListener("click", prevStep);
cueToggle.addEventListener("click", () => setCueVisible(!cueVisible));
voiceToggle.addEventListener("click", () => {
  const next = !isVoiceEnabled();
  setVoiceEnabled(next);
  voiceToggle.textContent = next ? "Sound on" : "Sound off";
  voiceToggle.setAttribute("aria-pressed", String(next));
  voiceToggle.classList.toggle("is-on", next);
  if (next) playSfx("pop");
});

window.addEventListener("keydown", (event) => {
  if (event.target instanceof HTMLButtonElement && (event.code === "Space" || event.code === "Enter")) {
    // Let the focused button handle its own activation, but keep Space/Enter
    // meaning "continue" for the presenter.
    event.preventDefault();
  }
  if (event.code === "Space" || event.code === "Enter" || event.code === "ArrowRight") {
    event.preventDefault();
    nextStep();
  } else if (event.code === "ArrowLeft") {
    event.preventDefault();
    prevStep();
  } else if (event.key.toLowerCase() === "c") {
    setCueVisible(!cueVisible);
  } else if (event.key.toLowerCase() === "r") {
    restart();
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

// Optional deep link for rehearsal and captures: ?page=3 (1-based), &instant=1
const params = new URLSearchParams(window.location.search);
const deepPage = Number(params.get("page"));
document.fonts.ready.then(() => {
  if (deepPage >= 1 && deepPage <= steps.length) {
    started = true;
    goToStep(deepPage - 1, { instant: params.get("instant") === "1" });
  } else {
    goToStep(-1, { instant: true });
  }
});
updateChrome();

if (import.meta.env.DEV) {
  window.__comic = { goToStep, nextStep, steps, finish: () => comicController?.finish() };
}
