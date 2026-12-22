// Close-up panels: the note, the painting, the clock you can set, the
// music box tune, the keypad and the dial rings. Each panel is a small
// scene of its own, and each one answers the moment you touch it.

import { CLOCK_TARGET, DIAL_SYMBOLS } from "./state.js";

function card(title, body, extraButtons = "") {
  return `<div class="card" role="dialog" aria-label="${title}">
    <h2>${title}</h2>${body}
    <div class="close-row">${extraButtons}<button type="button" data-close>Step back</button></div>
  </div>`;
}

export function notePanel() {
  return card("A torn note", `
    <div class="note-paper">
      “Locked in again? Then listen to the room.<br>
      The painting keeps my hour. The clock keeps a gear.<br>
      The music box sings the numbers. The window wears the rings.<br>
      And what the rug hides, the vent keeps.”<br>
      — the keeper
    </div>
    <p>Every line points at something you can already see.</p>`);
}

export function paintingPanel() {
  return card("The keeper's hour", `
    <svg class="clock-face" width="210" height="210" viewBox="0 0 210 210">
      <circle cx="105" cy="105" r="92" fill="#e9dcbc" stroke="#8a6420" stroke-width="7"/>
      ${[12, 3, 6, 9].map((n) => {
        const a = (n % 12) * 30 * Math.PI / 180;
        return `<text x="${105 + 68 * Math.sin(a)}" y="${112 - 68 * Math.cos(a)}" text-anchor="middle" font-size="24" fill="#5c4212">${n}</text>`;
      }).join("")}
      <line x1="105" y1="105" x2="76" y2="52" stroke="#2e2113" stroke-width="9" stroke-linecap="round"/>
      <line x1="105" y1="105" x2="126" y2="30" stroke="#2e2113" stroke-width="6" stroke-linecap="round"/>
      <circle cx="105" cy="105" r="8" fill="#8a6420"/>
    </svg>
    <p>The painted clock stands at <b>five past eleven</b> — and always will.
       The real clock on the wall stopped somewhere else entirely.</p>`);
}

export function windowPanel() {
  return card("Stained glass", `
    <p style="font-size:56px; letter-spacing:0.35em; margin:10px 0; color:#ffd97a">☾ ★ ☀</p>
    <p>Moon, then star, then sun — worked into the glass where anyone
       locked in would stare at it. Three symbols, left to right.
       The door has three rings waiting for exactly that.</p>`);
}

export function clockPanel(state) {
  const { hour, minute } = state.clock;
  const hourAngle = ((hour % 12) + minute / 60) * 30;
  const minuteAngle = minute * 6;
  const shown = `${hour}:${String(minute).padStart(2, "0")}`;
  return card("The stopped clock", `
    <svg class="clock-face" width="220" height="220" viewBox="0 0 220 220">
      <circle cx="110" cy="110" r="98" fill="#efe3c2" stroke="#8a6420" stroke-width="7"/>
      ${Array.from({ length: 12 }, (_, i) => {
        const a = i * 30 * Math.PI / 180;
        return `<circle cx="${110 + 82 * Math.sin(a)}" cy="${110 - 82 * Math.cos(a)}" r="4.5" fill="#5c4212"/>`;
      }).join("")}
      <line x1="110" y1="110" x2="${110 + 52 * Math.sin(hourAngle * Math.PI / 180)}" y2="${110 - 52 * Math.cos(hourAngle * Math.PI / 180)}" stroke="#2e2113" stroke-width="10" stroke-linecap="round"/>
      <line x1="110" y1="110" x2="${110 + 78 * Math.sin(minuteAngle * Math.PI / 180)}" y2="${110 - 78 * Math.cos(minuteAngle * Math.PI / 180)}" stroke="#2e2113" stroke-width="6" stroke-linecap="round"/>
      <circle cx="110" cy="110" r="9" fill="#8a6420"/>
    </svg>
    <p>It reads <b>${shown}</b>. The hands still turn if you coax them —
       set the keeper's hour and see what the clock gives back.</p>`,
    `<button type="button" data-clock="hour">Hour +1</button>
     <button type="button" data-clock="minute">Minute +5</button>
     <button type="button" data-clock="check">Let it strike</button>`);
}

export function musicBoxPanel(state, litIndex = -1) {
  const notes = ["♪", "♩", "♬", "♫"];
  const order = [2, 0, 3, 1];
  const shown = notes.map((note, i) =>
    `<span class="${i === litIndex ? "lit" : ""}">${note}</span>`).join("");
  const body = state.flags.gearFitted
    ? `<div class="music-notes">${shown}</div>
       <p>${state.flags.tuneHeard
          ? "Four notes, lit in the order <b>3 · 1 · 4 · 2</b>. Somewhere, a keypad is listening."
          : "The gear meshes. Wind it, and watch which notes light up — the order is the point."}</p>`
    : `<div class="music-notes">${shown}</div>
       <p>The crank turns, but nothing catches. Inside, an empty axle
          waits for a gear about the size of your thumbnail.</p>`;
  return card("The music box", body,
    state.flags.gearFitted
      ? `<button type="button" data-music="play">${state.flags.tuneHeard ? "Play it again" : "Wind and play"}</button>`
      : "");
}

export function keypadPanel(entry, open) {
  const display = open ? "OPEN" : (entry.padEnd(4, "·").split("").join(" "));
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "⌫"];
  return card("Keypad lock", `
    <div class="keypad-display" id="keypad-display">${display}</div>
    <p>${open ? "The first lock sighs open." : "Four digits. The room has already sung them to you — if you were watching."}</p>
    <div class="keypad-grid">
      ${keys.map((key) => `<button type="button" data-key="${key}" ${open ? "disabled" : ""}>${key}</button>`).join("")}
    </div>`);
}

export function dialPanel(state) {
  const rings = state.dial.map((symbolIndex, ring) => `
    <div class="dial-ring">
      <div class="face" style="transform: rotate(${symbolIndex * 90}deg)">${DIAL_SYMBOLS[symbolIndex]}</div>
      <button type="button" data-dial="${ring}">Turn ring ${ring + 1}</button>
    </div>`).join("");
  return card("Dial-ring lock", `
    <div class="dial-rings">${rings}</div>
    <p>${state.locks.dial
        ? "Moon, star, sun. The second lock turns with a deep, satisfied clunk."
        : "Three brass rings, four symbols each. The window already told you the order."}</p>`);
}

export function simplePanel(title, body) {
  return card(title, `<p>${body}</p>`);
}

export function clockIsSet(state) {
  return state.clock.hour === CLOCK_TARGET.hour && state.clock.minute === CLOCK_TARGET.minute;
}
