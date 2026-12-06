import { chapter4 } from "./chapter4.js";
import { chapter5 } from "./chapter5.js";
import { chapter6 } from "./chapter6.js";
import { chapter7 } from "./chapter7.js";
import { withCards, CLOSING } from "./cards.js";

/*
 * Tasted — comic story, chapters 1–3 (pages 2–12). Chapter 4 (pages 14–23),
 * chapter 5 (pages 25–31), chapter 6 (pages 33–35, the app demo video) and
 * chapter 7 (pages 37–43) live in chapter4.js … chapter7.js and are appended
 * at the end. cards.js adds a title card before every chapter (pages 1, 5, 9,
 * 13, 24, 32, 36) and the closing page (44).
 *
 * Panel schema (all positions are % of the panel):
 *   scene:   living | fridge | kitchen | night | tasted | death | end | street
 *   fx:      burst | speed | glow | rain | vignette   (string or array)
 *   props:   behind the cast  — string or { type, x, y, w, ... }
 *   front:   in front of the cast (counters, tables)
 *   chars:   { id, x, h, bottom, mood, pose, look, tilt, fx, hold, flip, lying, dim }
 *            mood: neutral happy excited frustrated bored tired sad surprised dead determined
 *            pose: idle phone hold shrug point wave cheer sprawl hip
 *   ghosts:  { id, x, h, bottom }
 *   phone:   { type, x, w, top | bottom, rot }
 *   bubbles: { who, x, y, w, text, kind: speech | phone, tail: auto | left | right | none }
 *   caption / captions: { text, pos: top | bottom, x, w }
 *   sfx:     { text, x, y, rot, size, color, kind: pop | stamp, at: start | end, sound }
 *   manual:  true  — hold this panel until the presenter presses Continue/Space
 * Bubble tails aim at the speaker automatically.
 */
const pages = [
  /* ================================================================ */
  /* CHAPTER 01 — THE COUCH                                            */
  /* ================================================================ */
  {
    id: "couch",
    chapter: "01 · The couch",
    title: "Friday, 8:10 PM",
    cue: "Open on the couch. Four friends, one question, zero ideas.",
    comic: {
      chapterNo: "CHAPTER 01",
      chapterTitle: "THE COUCH",
      pageCaption: "FRIDAY. 8:10 PM.",
      layout: "hero",
      panels: [
        {
          area: "a",
          tone: "warm",
          scene: "living",
          props: [{ type: "couch", x: 2, w: 96 }, { type: "lamp", x: 88 }],
          chars: [
            { id: "maya", x: 2, h: 58, bottom: 6, mood: "neutral", fx: "question", look: "up" },
            { id: "adam", x: 25, h: 56, bottom: 6, mood: "bored", pose: "shrug" },
            { id: "sara", x: 48, h: 58, bottom: 6, mood: "bored", pose: "phone" },
            { id: "karim", x: 71, h: 56, bottom: 6, mood: "happy", hold: "popcorn" },
          ],
          bubbles: [
            { who: "Maya", x: 3, y: 5, text: "What do we eat?" },
            { who: "Adam", x: 28, y: 22, text: "You pick." },
          ],
          caption: { text: "FOUR FRIENDS. ONE QUESTION.", pos: "bottom" },
        },
        {
          area: "b",
          tone: "warm",
          scene: "fridge",
          props: [{ type: "fridge", x: 46, w: 42 }],
          chars: [{ id: "maya", x: 0, h: 84, bottom: 0, mood: "sad", look: "right", z: 6 }],
          bubbles: [{ who: "Maya", x: 30, y: 5, text: "Nothing inspiring." }],
          sfx: [{ text: "EMPTY.", x: 56, y: 40, rot: -8, size: 48, color: "#FFFFFF" }],
          caption: { text: "THE FRIDGE.", pos: "bottom" },
        },
        {
          area: "c",
          tone: "dusk",
          scene: "living",
          fx: "glow",
          props: [{ type: "couch", x: 0, w: 100 }],
          chars: [
            { id: "maya", x: -2, h: 92, bottom: -10, mood: "bored", pose: "phone" },
            { id: "adam", x: 21, h: 90, bottom: -10, mood: "tired", pose: "phone" },
            { id: "sara", x: 44, h: 92, bottom: -10, mood: "bored", pose: "phone" },
            { id: "karim", x: 67, h: 90, bottom: -10, mood: "frustrated", pose: "phone" },
          ],
          bubbles: [{ who: "Adam", x: 30, y: 4, text: "I don't know." }],
          caption: { text: "FOUR PHONES. ZERO IDEAS.", pos: "top", x: 64 },
        },
      ],
    },
  },
  {
    id: "delivery-apps",
    chapter: "01 · The couch",
    title: "The apps",
    cue: "The delivery apps show menus, not inspiration. Every option feels the same.",
    comic: {
      chapterNo: "CHAPTER 01",
      chapterTitle: "THE COUCH",
      pageCaption: "FRIDAY. 8:24 PM.",
      layout: "grid3",
      panels: [
        {
          area: "a",
          tone: "warm",
          scene: "living",
          props: [{ type: "couch", x: -10, w: 120 }],
          chars: [
            { id: "maya", x: -4, h: 46, mood: "bored", look: "right" },
            { id: "adam", x: 22, h: 45, mood: "neutral", pose: "phone" },
          ],
          phone: { type: "delivery", x: 50, top: 3, w: 46, rot: 4 },
          bubbles: [
            { who: "Adam", x: 3, y: 4, w: 46, text: "Burgers. Pizza. Sushi." },
            { who: "Maya", x: 3, y: 30, text: "Again?" },
          ],
          caption: { text: "THE APPS.", pos: "bottom" },
        },
        {
          area: "b",
          tone: "warm",
          scene: "living",
          props: [{ type: "couch", x: -10, w: 120 }],
          chars: [
            { id: "sara", x: 30, h: 46, mood: "neutral", pose: "phone" },
            { id: "karim", x: 55, h: 45, mood: "excited", look: "left" },
          ],
          phone: { type: "delivery-two", x: 4, top: 3, w: 46, rot: -4 },
          bubbles: [
            { who: "Sara", x: 52, y: 4, w: 46, text: "Something light?" },
            { who: "Karim", x: 52, y: 28, w: 46, text: "Something fried." },
          ],
          caption: { text: "NO INSPIRATION.", pos: "bottom" },
        },
        {
          area: "c",
          tone: "warm",
          scene: "living",
          fx: "speed",
          props: [{ type: "couch", x: -6, w: 112 }, { type: "menu-swirl" }],
          chars: [
            { id: "maya", x: -6, h: 40, mood: "frustrated", pose: "phone" },
            { id: "adam", x: 17, h: 39, mood: "tired", pose: "phone" },
            { id: "sara", x: 40, h: 40, mood: "bored", pose: "phone" },
            { id: "karim", x: 63, h: 39, mood: "tired", pose: "phone" },
          ],
          bubbles: [{ who: "Maya", x: 3, y: 3, w: 60, text: "It all looks the same." }],
          sfx: [
            { text: "SCROLL", x: 50, y: 50, rot: -10, size: 58, sound: "whoosh" },
            { text: "SCROLL", x: 6, y: 30, rot: 8, size: 42, sound: "whoosh" },
          ],
          caption: { text: "8:24 PM.", pos: "bottom" },
        },
      ],
    },
  },
  {
    id: "friction",
    chapter: "01 · The couch",
    title: "The friction",
    cue: "Maya sees the dish on social. But there is no path from inspiration to order. Months later, they still haven't eaten.",
    comic: {
      chapterNo: "CHAPTER 01",
      chapterTitle: "THE COUCH",
      pageCaption: "FRIDAY. 8:41 PM.",
      layout: "top3bottom",
      panels: [
        {
          area: "a",
          tone: "warm",
          scene: "living",
          fx: "burst",
          chars: [{ id: "maya", x: -4, h: 86, bottom: -20, mood: "excited", pose: "phone", fx: "heart" }],
          phone: { type: "social", x: 52, top: 6, w: 44, rot: 5 },
          bubbles: [{ who: "Maya", x: 3, y: 4, w: 46, text: "That. I want that." }],
          caption: { text: "INSTAGRAM.", pos: "bottom", x: 54 },
        },
        {
          area: "b",
          tone: "warm",
          scene: "living",
          chars: [{ id: "sara", x: -4, h: 82, bottom: -20, mood: "surprised", pose: "phone", fx: "question" }],
          phone: { type: "tag", x: 52, top: 6, w: 44, rot: -4 },
          bubbles: [{ who: "Sara", x: 3, y: 4, w: 50, text: "Where do we order this?" }],
          caption: { text: "A TAG. NOT A MENU.", pos: "bottom", x: 50 },
        },
        {
          area: "c",
          tone: "warm",
          scene: "living",
          chars: [{ id: "adam", x: -4, h: 86, bottom: -20, mood: "frustrated", pose: "phone" }],
          phone: { type: "search", x: 52, top: 6, w: 44, rot: 4 },
          bubbles: [{ who: "Adam", x: 3, y: 4, w: 46, text: "Not on delivery." }],
          caption: { text: "SEARCH. SEARCH AGAIN.", pos: "bottom", x: 44 },
        },
        {
          area: "d",
          tone: "dark",
          scene: "death",
          manual: true,
          props: [
            { type: "couch", x: 3, w: 56 },
            { type: "tv", x: 62, y: 22, w: 14, text: "Still deciding…" },
            "cobwebs",
            { type: "calendar", x: 57, y: 60 },
            { type: "clock", x: 90, y: 60 },
            "phones-dropped",
            "dust",
          ],
          chars: [
            { id: "maya", x: 4, h: 34, bottom: 4, mood: "dead", pose: "sprawl", lying: true, dim: true },
            { id: "adam", x: 18, h: 33, bottom: 4, mood: "dead", pose: "sprawl", lying: true, dim: true },
            { id: "sara", x: 32, h: 34, bottom: 4, mood: "dead", pose: "sprawl", lying: true, dim: true },
            { id: "karim", x: 46, h: 33, bottom: 4, mood: "dead", pose: "sprawl", lying: true, dim: true },
          ],
          ghosts: [
            { id: "maya", x: 9, h: 40, bottom: 38 },
            { id: "adam", x: 23, h: 40, bottom: 44 },
            { id: "sara", x: 37, h: 40, bottom: 38 },
            { id: "karim", x: 51, h: 40, bottom: 44 },
          ],
          caption: {
            text: "MANY MONTHS LATER. THEY NEVER AGREED. THEY NEVER ORDERED. THEY NEVER WATCHED THE MOVIE.",
            pos: "top",
            w: 70,
          },
          sfx: [
            { text: "THEY DIED.", x: 77, y: 22, rot: -9, size: 76, kind: "stamp" },
            { text: "THE END.", x: 82, y: 70, rot: 4, size: 40, at: "end", color: "#F4EEE6", sound: "sad" },
          ],
        },
      ],
    },
  },

  /* ================================================================ */
  /* CHAPTER 02 — THE KITCHEN                                          */
  /* ================================================================ */
  {
    id: "kitchen",
    chapter: "02 · The kitchen",
    title: "The same Friday, 8:12 PM",
    cue: "Cut to Omar's kitchen. The same dish. The same Friday. The same DM.",
    comic: {
      chapterNo: "CHAPTER 02",
      chapterTitle: "THE KITCHEN",
      pageCaption: "THE SAME FRIDAY. 8:12 PM.",
      layout: "hero",
      panels: [
        {
          area: "a",
          tone: "kitchen",
          scene: "kitchen",
          chars: [
            { id: "omar", x: 2, h: 64, bottom: 14, mood: "happy", pose: "phone" },
            { id: "hind", x: 30, h: 64, bottom: 14, mood: "excited", pose: "point" },
          ],
          front: [{ type: "counter" }, { type: "ramen", x: 62, y: 8, w: 32 }],
          bubbles: [
            { who: "Hind", x: 36, y: 4, text: "This one is different." },
            { who: "Omar", x: 3, y: 16, text: "Post it." },
          ],
          caption: { text: "ATLAS RAMEN HOUSE.", pos: "bottom" },
        },
        {
          area: "b",
          tone: "cool",
          scene: "tasted",
          fx: "burst",
          props: [{ type: "notifications" }],
          phone: { type: "analytics", x: 6, bottom: -30, w: 36, rot: -4 },
          sfx: [{ text: "PING!", x: 70, y: 8, rot: 10, size: 62, sound: "ping" }],
          caption: { text: "THE POST LANDS.", pos: "bottom", x: 54 },
        },
        {
          area: "c",
          tone: "cool",
          scene: "kitchen",
          chars: [{ id: "mehdi", x: 0, h: 84, bottom: -6, mood: "surprised", pose: "phone", fx: "sweat" }],
          phone: { type: "dm", x: 62, bottom: -30, w: 33, rot: 4 },
          bubbles: [
            { who: "Mehdi", x: 29, y: 6, w: 42, text: "We're at 48 Rue des Gourmets." },
            { who: "Sara", x: 33, y: 42, w: 34, text: "Are you on Glovo?", kind: "phone" },
            { who: "Mehdi", x: 29, y: 74, text: "Not yet." },
          ],
          caption: { text: "THE SAME DM.", pos: "top", x: 74 },
        },
      ],
    },
  },
  {
    id: "manual",
    chapter: "02 · The kitchen",
    title: "Attention is not demand",
    cue: "The restaurant is busy doing marketing by hand. The orders do not follow.",
    comic: {
      chapterNo: "CHAPTER 02",
      chapterTitle: "THE KITCHEN",
      pageCaption: "FRIDAY. 9:36 PM.",
      layout: "grid3",
      panels: [
        {
          area: "a",
          tone: "cool",
          scene: "kitchen",
          fx: "speed",
          chars: [{ id: "mehdi", x: 2, h: 50, mood: "frustrated", pose: "phone", fx: "sweat" }],
          phone: { type: "dm-flood", x: 46, top: 3, w: 50, rot: 4 },
          bubbles: [
            { who: "Mehdi", x: 3, y: 4, w: 42, text: "Another DM." },
            { who: "Mehdi", x: 3, y: 24, w: 42, text: "Another call." },
          ],
          sfx: [
            { text: "RING!", x: 54, y: 68, rot: 12, size: 54, sound: "ping" },
            { text: "BZZT", x: 4, y: 44, rot: -10, size: 40 },
          ],
          caption: { text: "EVERY ORDER IS A CONVERSATION.", pos: "bottom" },
        },
        {
          area: "b",
          tone: "kitchen",
          scene: "kitchen",
          props: [{ type: "rail" }],
          chars: [{ id: "omar", x: 16, h: 54, bottom: 12, mood: "sad", look: "up" }],
          front: [{ type: "counter" }],
          bubbles: [{ who: "Omar", x: 40, y: 4, text: "Two orders." }],
          caption: { text: "40.2K VIEWS.", pos: "bottom" },
        },
        {
          area: "c",
          tone: "cool",
          scene: "kitchen",
          phone: { type: "invoice", x: 46, top: 3, w: 50, rot: 3 },
          chars: [{ id: "omar", x: -2, h: 50, mood: "frustrated", look: "right" }],
          bubbles: [{ who: "Omar", x: 3, y: 4, w: 44, text: "We made people hungry." }],
          caption: { text: "WE DIDN'T MAKE IT EASY TO EAT.", pos: "bottom" },
        },
      ],
    },
  },
  {
    id: "empty-restaurant",
    chapter: "02 · The kitchen",
    title: "11:58 PM",
    cue: "End of night. The restaurant did the marketing. The platform took the order. Nobody owns the customer.",
    comic: {
      chapterNo: "CHAPTER 02",
      chapterTitle: "THE KITCHEN",
      pageCaption: "11:58 PM. THE SAME CITY.",
      layout: "wide",
      panels: [
        {
          area: "a",
          tone: "dark",
          scene: "night",
          fx: "vignette",
          props: [{ type: "chairs" }, { type: "spotlight", x: 34 }],
          chars: [{ id: "omar", x: 38, h: 34, bottom: 10, mood: "sad", tilt: 6 }],
          caption: { text: "THE SAME CITY. THE SAME NIGHT.", pos: "top" },
        },
        {
          area: "b",
          tone: "cool",
          scene: "night",
          fx: "rain",
          chars: [{ id: "omar", x: 6, h: 128, bottom: -22, mood: "sad", fx: "tear", tilt: -4 }],
          bubbles: [
            {
              who: "Omar",
              x: 6,
              y: 4,
              w: 78,
              text: "We made people hungry. We didn't make it easy to eat.",
            },
          ],
          sfx: [{ text: "sigh…", x: 72, y: 30, rot: 8, size: 52, color: "#9FB4FF", at: "end" }],
          caption: { text: "ATTENTION ISN'T AN ORDER.", pos: "bottom" },
        },
      ],
    },
  },

  /* ================================================================ */
  /* CHAPTER 03 — THE BRIDGE                                           */
  /* ================================================================ */
  {
    id: "bridge",
    chapter: "03 · The bridge",
    title: "One tap later",
    cue: "The same post, now inside Tasted. The post is the menu, and the order is one tap away.",
    comic: {
      chapterNo: "CHAPTER 03",
      chapterTitle: "THE BRIDGE",
      pageCaption: "THE SAME FRIDAY. ONE TAP LATER.",
      layout: "grid3",
      panels: [
        {
          area: "a",
          tone: "blue",
          scene: "tasted",
          chars: [{ id: "maya", x: -4, h: 56, mood: "excited", pose: "phone" }],
          phone: { type: "tasted-post", x: 46, top: 3, w: 50, rot: 3 },
          bubbles: [{ who: "Maya", x: 3, y: 4, w: 42, text: "I found it." }],
          caption: { text: "A POST WITH A MENU ITEM.", pos: "bottom" },
        },
        {
          area: "b",
          tone: "blue",
          scene: "tasted",
          fx: "burst",
          chars: [{ id: "maya", x: -4, h: 56, mood: "determined", pose: "phone" }],
          phone: { type: "tasted-tap", x: 46, top: 3, w: 50, rot: -3 },
          bubbles: [{ who: "Maya", x: 3, y: 4, w: 42, text: "Ordered." }],
          sfx: [{ text: "TAP!", x: 6, y: 34, rot: -12, size: 64, sound: "tap" }],
          caption: { text: "ONE TAP.", pos: "bottom" },
        },
        {
          area: "c",
          tone: "blue",
          scene: "kitchen",
          props: [{ type: "flying-ticket" }],
          chars: [{ id: "omar", x: 40, h: 56, mood: "excited", pose: "cheer" }],
          phone: { type: "queue", x: 4, top: 3, w: 50, rot: -3 },
          bubbles: [{ who: "Omar", x: 58, y: 4, text: "Finally." }],
          sfx: [{ text: "DING!", x: 60, y: 22, rot: 10, size: 56, sound: "ping" }],
          caption: { text: "OMAR SEES THE ORDER.", pos: "bottom" },
        },
      ],
    },
  },
  {
    id: "loop",
    chapter: "03 · The bridge",
    title: "The loop",
    cue: "The loop is the product: discover, engage, connect, order.",
    comic: {
      chapterNo: "CHAPTER 03",
      chapterTitle: "THE BRIDGE",
      pageCaption: "THE SAME FRIDAY. ONE TAP LATER.",
      layout: "grid4",
      panels: [
        {
          area: "a",
          tone: "blue",
          scene: "tasted",
          chars: [{ id: "maya", x: 4, h: 90, bottom: -6, mood: "excited", pose: "phone", fx: "exclaim" }],
          phone: { type: "tasted-post", x: 40, top: 14, w: 25, rot: 3 },
          sfx: [{ text: "STOP!", x: 70, y: 40, rot: 8, size: 60, sound: "pop" }],
          caption: { text: "1. DISCOVER. THE POST IS THE MENU.", pos: "top" },
        },
        {
          area: "b",
          tone: "blue",
          scene: "tasted",
          props: [{ type: "hearts" }],
          chars: [
            { id: "maya", x: 2, h: 90, bottom: -6, mood: "happy", pose: "phone" },
            { id: "sara", x: 72, h: 92, bottom: -6, mood: "excited", pose: "phone", fx: "heart" },
          ],
          phone: { type: "tasted-engage", x: 37, top: 14, w: 25, rot: -3 },
          bubbles: [{ who: "Maya", x: 2, y: 18, text: "Like. Comment." }],
          caption: { text: "2. ENGAGE.", pos: "top" },
        },
        {
          area: "c",
          tone: "blue",
          scene: "tasted",
          chars: [
            { id: "maya", x: 2, h: 90, bottom: -6, mood: "neutral", pose: "phone" },
            { id: "omar", x: 72, h: 88, bottom: -6, mood: "happy", pose: "phone" },
          ],
          phone: { type: "chat", x: 37, top: 14, w: 25, rot: 2 },
          bubbles: [{ who: "Maya", x: 2, y: 18, text: "Ask." }],
          caption: { text: "3. CONNECT.", pos: "top" },
        },
        {
          area: "d",
          tone: "blue",
          scene: "kitchen",
          props: [{ type: "flying-ticket" }],
          chars: [
            { id: "maya", x: 2, h: 90, bottom: -6, mood: "happy", pose: "phone" },
            { id: "omar", x: 70, h: 88, bottom: -6, mood: "excited", pose: "cheer" },
          ],
          phone: { type: "tasted-order", x: 37, top: 14, w: 25, rot: -2 },
          bubbles: [{ who: "Omar", x: 64, y: 16, text: "One tap." }],
          caption: { text: "4. ORDER.", pos: "top" },
        },
      ],
    },
  },
  {
    id: "ending",
    chapter: "03 · The bridge",
    title: "From scroll to table",
    cue: "The same four friends, the same Friday, now with dinner and a movie. Close on the loop.",
    comic: {
      chapterNo: "CHAPTER 03",
      chapterTitle: "THE BRIDGE",
      pageCaption: "THE SAME FRIDAY. ONE TAP LATER.",
      layout: "wide",
      panels: [
        {
          area: "a",
          tone: "warm",
          scene: "living",
          props: [{ type: "couch", x: 2, w: 96 }, { type: "tv", x: 74, y: 56, w: 22, text: "▶ MOVIE NIGHT", on: true }],
          chars: [
            { id: "maya", x: 2, h: 54, bottom: 8, mood: "happy", pose: "hold" },
            { id: "adam", x: 25, h: 52, bottom: 8, mood: "happy", pose: "hold" },
            { id: "sara", x: 48, h: 54, bottom: 8, mood: "excited", pose: "hold" },
            { id: "karim", x: 71, h: 52, bottom: 8, mood: "happy", pose: "hold" },
          ],
          bubbles: [{ who: "Maya", x: 3, y: 5, text: "Best Friday ever." }],
          sfx: [{ text: "THEY LIVED.", x: 36, y: 22, rot: -6, size: 76, kind: "stamp", color: "#2944CC", sound: "tada" }],
          caption: { text: "THEY ORDERED. THEY WATCHED THE MOVIE.", pos: "bottom" },
        },
        {
          area: "b",
          tone: "dark",
          scene: "end",
          props: [{ type: "loop" }],
          chars: [
            { id: "maya", x: 2, h: 34, mood: "happy", pose: "wave" },
            { id: "omar", x: 76, h: 34, mood: "happy", pose: "wave", flip: true },
          ],
          caption: { text: "FROM SCROLL TO TABLE.", pos: "top" },
          sfx: [{ text: "THE END.", x: 36, y: 84, rot: -4, size: 54, at: "end", sound: "tada" }],
        },
      ],
    },
  },
  ...chapter4,
  ...chapter5,
  ...chapter6,
  ...chapter7,
];

/* A title card before every chapter, and the closing page at the end. */
export const steps = [...withCards(pages), CLOSING];
