// Wiring the room together: hotspots, inventory, panels, hints, the timer
// and the walk out. The chain is note → painting → clock → gear → music
// box → keypad, window → dial rings, and rug → screwdriver → vent → key.

import { ITEMS, KEYPAD_CODE, DIAL_TARGET, DIAL_SYMBOLS, freshState, give, take, locksOpen, allOpen, nextHint, rating } from "./state.js";
import { renderRoom } from "./room.js";
import { notePanel, paintingPanel, windowPanel, clockPanel, musicBoxPanel, keypadPanel, dialPanel, simplePanel, clockIsSet } from "./panels.js";
import { sfx, setSound } from "./audio.js";

const roomEl = document.querySelector("#room");
const panelEl = document.querySelector("#panel");
const endingEl = document.querySelector("#ending");
const introEl = document.querySelector("#intro");
const inventoryEl = document.querySelector("#inventory");
const messageEl = document.querySelector("#message");
const toastEl = document.querySelector("#toast");
const timerEl = document.querySelector("#timer");

let state = freshState();
let keypadEntry = "";
let panelKind = null;
let toastTimer = null;
let soundOn = true;

function say(text) {
  messageEl.textContent = text;
}

function toast(text) {
  toastEl.textContent = text;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
}

function progress(text) {
  state.lastProgressAt = Date.now();
  say(text);
  toast(text);
}

function render() {
  roomEl.innerHTML = renderRoom(state);
  for (const spot of roomEl.querySelectorAll("[data-hotspot]")) {
    spot.addEventListener("click", () => onHotspot(spot.dataset.hotspot));
    spot.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        onHotspot(spot.dataset.hotspot);
      }
    });
  }
  const chips = { keypad: "#hud-keypad", dial: "#hud-dial", key: "#hud-key" };
  for (const [lock, selector] of Object.entries(chips)) {
    const chip = document.querySelector(selector);
    chip.classList.toggle("open", state.locks[lock]);
    chip.textContent = `${state.locks[lock] ? "✓" : lock === "keypad" ? "⌨" : lock === "dial" ? "◎" : "◆"} ${lock === "keypad" ? "Keypad" : lock === "dial" ? "Dial rings" : "Brass key"}`;
  }
  renderInventory();
}

function renderInventory() {
  const slots = [];
  for (let i = 0; i < 4; i++) {
    const item = state.inventory[i];
    if (!item) {
      slots.push(`<button type="button" class="inv-slot empty" disabled><span class="icon">·</span>empty</button>`);
    } else {
      const selected = state.selected === item ? " selected" : "";
      slots.push(`<button type="button" class="inv-slot${selected}" data-item="${item}" title="${ITEMS[item].name}">
        <span class="icon">${ITEMS[item].icon}</span>${ITEMS[item].name}</button>`);
    }
  }
  inventoryEl.innerHTML = slots.join("");
  for (const slot of inventoryEl.querySelectorAll("[data-item]")) {
    slot.addEventListener("click", () => onItem(slot.dataset.item));
  }
}

function onItem(item) {
  sfx.click();
  if (item === "note") {
    openPanel("note", notePanel());
    return;
  }
  state.selected = state.selected === item ? null : item;
  say(state.selected
    ? `${ITEMS[item].name} in hand. Click where it belongs.`
    : "You put it back in your pocket.");
  renderInventory();
}

function openPanel(kind, html) {
  panelKind = kind;
  panelEl.innerHTML = html;
  panelEl.hidden = false;
  wirePanel();
}

function closePanel() {
  panelKind = null;
  panelEl.hidden = true;
  panelEl.innerHTML = "";
}

function refreshPanel() {
  if (panelKind === "clock") openPanel("clock", clockPanel(state));
  else if (panelKind === "keypad") openPanel("keypad", keypadPanel(keypadEntry, state.locks.keypad));
  else if (panelKind === "dial") openPanel("dial", dialPanel(state));
  else if (panelKind === "musicbox") openPanel("musicbox", musicBoxPanel(state));
}

function wirePanel() {
  for (const btn of panelEl.querySelectorAll("[data-close]")) {
    btn.addEventListener("click", () => { sfx.click(); closePanel(); });
  }
  for (const btn of panelEl.querySelectorAll("[data-clock]")) {
    btn.addEventListener("click", () => onClockButton(btn.dataset.clock));
  }
  for (const btn of panelEl.querySelectorAll("[data-key]")) {
    btn.addEventListener("click", () => onKeypadKey(btn.dataset.key));
  }
  for (const btn of panelEl.querySelectorAll("[data-dial]")) {
    btn.addEventListener("click", () => onDialTurn(Number(btn.dataset.dial)));
  }
  for (const btn of panelEl.querySelectorAll("[data-music]")) {
    btn.addEventListener("click", playTune);
  }
}

function onClockButton(action) {
  if (action === "hour") {
    state.clock.hour = (state.clock.hour % 12) + 1;
    sfx.clockTick();
  } else if (action === "minute") {
    state.clock.minute = (state.clock.minute + 5) % 60;
    sfx.clockTick();
  } else if (action === "check") {
    if (clockIsSet(state) && !state.flags.gearTaken) {
      state.flags.gearTaken = true;
      give(state, "gear");
      sfx.cuckoo();
      setTimeout(() => sfx.pickup(), 420);
      progress("The clock strikes, a little door pops — and a small gear drops into your hand.");
      closePanel();
      render();
      return;
    }
    if (state.flags.gearTaken) {
      say("The clock ticks contentedly now. It has given what it had.");
    } else {
      sfx.denied();
      say("A dull thunk. That is not the keeper's hour — the painting knows it.");
    }
  }
  refreshPanel();
  render();
}

function onKeypadKey(key) {
  if (state.locks.keypad) return;
  sfx.keyBeep();
  if (key === "C") keypadEntry = "";
  else if (key === "⌫") keypadEntry = keypadEntry.slice(0, -1);
  else if (keypadEntry.length < 4) keypadEntry += key;
  if (keypadEntry.length === 4) {
    if (keypadEntry === KEYPAD_CODE) {
      state.locks.keypad = true;
      sfx.lockOpen();
      progress(`Keypad lock open — ${locksOpen(state)} of 3. The tune was the code all along.`);
      refreshPanel();
      render();
      maybeReady();
      return;
    }
    sfx.denied();
    const display = panelEl.querySelector("#keypad-display");
    if (display) {
      display.classList.remove("shake");
      void display.offsetWidth;
      display.classList.add("shake");
    }
    say("Wrong code. The music box would not sing it that way.");
    keypadEntry = "";
    setTimeout(refreshPanel, 450);
    return;
  }
  refreshPanel();
}

function onDialTurn(ring) {
  if (state.locks.dial) return;
  state.dial[ring] = (state.dial[ring] + 1) % DIAL_SYMBOLS.length;
  sfx.dialTurn();
  const shown = state.dial.map((i) => DIAL_SYMBOLS[i]);
  if (shown.join("") === DIAL_TARGET.join("")) {
    state.locks.dial = true;
    sfx.lockOpen();
    progress(`Dial-ring lock open — ${locksOpen(state)} of 3. Moon, star, sun.`);
    refreshPanel();
    render();
    maybeReady();
    return;
  }
  refreshPanel();
  render();
}

function playTune() {
  const order = [2, 0, 3, 1];
  order.forEach((noteIndex, step) => {
    setTimeout(() => {
      sfx.note(noteIndex);
      if (panelKind === "musicbox") {
        panelEl.innerHTML = musicBoxPanel(state, noteIndex);
        wirePanel();
      }
      if (step === order.length - 1) {
        state.flags.tuneHeard = true;
        progress("The tune lights four notes in order: 3 · 1 · 4 · 2.");
        setTimeout(() => { if (panelKind === "musicbox") refreshPanel(); }, 650);
      }
    }, 520 * (step + 1));
  });
}

function maybeReady() {
  if (allOpen(state)) {
    say("All three locks are open. Click the door and walk out.");
    toast("All three locks open — the door is yours.");
  }
}

function escape() {
  state.escapedAt = Date.now();
  sfx.door();
  render();
  const seconds = Math.round((state.escapedAt - state.startedAt) / 1000);
  const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  endingEl.innerHTML = `<div class="card">
    <p class="eyebrow">The vault door swings wide</p>
    <h2>You escaped the Clockmaker's Vault</h2>
    <p>Cool night air, a streetlamp, and behind you a clock striking
       five past eleven — right on time.</p>
    <div class="ending-stats">
      <div><b>${time}</b><span>time</span></div>
      <div><b>${state.hintsUsed}</b><span>hints</span></div>
      <div><b>${state.clicks}</b><span>clicks</span></div>
    </div>
    <p><b>${rating(state)}</b></p>
    <div class="close-row"><button type="button" id="again-btn">Play again</button></div>
  </div>`;
  endingEl.hidden = false;
  endingEl.querySelector("#again-btn").addEventListener("click", restart);
}

function onHotspot(id) {
  if (!state.startedAt || state.escapedAt) return;
  state.clicks++;
  const f = state.flags;
  const held = state.selected;

  if (id === "coat") {
    if (!f.noteTaken) {
      f.noteTaken = true;
      give(state, "note");
      sfx.pickup();
      progress("In the coat pocket: a torn note. Click it in your inventory to read.");
      render();
      openPanel("note", notePanel());
    } else {
      sfx.click();
      say("The coat pocket is empty now. It smells faintly of machine oil.");
    }
    return;
  }
  if (id === "painting") {
    f.paintingSeen = true;
    state.lastProgressAt = Date.now();
    sfx.click();
    openPanel("painting", paintingPanel());
    return;
  }
  if (id === "window") {
    f.windowSeen = true;
    state.lastProgressAt = Date.now();
    sfx.click();
    openPanel("window", windowPanel());
    return;
  }
  if (id === "clock") {
    sfx.click();
    openPanel("clock", clockPanel(state));
    return;
  }
  if (id === "musicbox") {
    if (held === "gear" && !f.gearFitted) {
      f.gearFitted = true;
      take(state, "gear");
      sfx.lockOpen();
      progress("The small gear clicks into the music box. Now wind it.");
      render();
      openPanel("musicbox", musicBoxPanel(state));
      return;
    }
    sfx.click();
    openPanel("musicbox", musicBoxPanel(state));
    return;
  }
  if (id === "keypad") {
    sfx.click();
    openPanel("keypad", keypadPanel(keypadEntry, state.locks.keypad));
    return;
  }
  if (id === "dial") {
    sfx.click();
    openPanel("dial", dialPanel(state));
    return;
  }
  if (id === "rug") {
    if (!f.rugLifted) {
      f.rugLifted = true;
      sfx.screw();
      progress("Under the rug corner: a screwdriver, hidden in plain sight.");
      render();
    } else if (!state.inventory.includes("screwdriver") && !f.ventOpen) {
      give(state, "screwdriver");
      sfx.pickup();
      progress("Screwdriver taken. Four vent screws are suddenly very interesting.");
      render();
    } else {
      sfx.click();
      say("Just floorboards under there now.");
    }
    return;
  }
  if (id === "vent") {
    if (!f.ventOpen) {
      if (held === "screwdriver" || state.inventory.includes("screwdriver")) {
        f.ventOpen = true;
        take(state, "screwdriver");
        sfx.screw();
        setTimeout(() => sfx.lockOpen(), 250);
        progress("Four screws out. Inside the vent, something brass glints.");
        render();
      } else {
        sfx.denied();
        say("A screwed-shut vent. You need a screwdriver — the room must keep one somewhere.");
      }
    } else if (!state.inventory.includes("brassKey") && !state.locks.key) {
      give(state, "brassKey");
      sfx.pickup();
      progress("The brass key, heavy and warm. One lock left that wants it.");
      render();
    } else {
      sfx.click();
      say("The vent is empty, and considerably less mysterious.");
    }
    return;
  }
  if (id === "keyhole") {
    if (state.locks.key) {
      sfx.click();
      say("The brass key sits turned in the lock. That one is done.");
    } else if (held === "brassKey" || state.inventory.includes("brassKey")) {
      state.locks.key = true;
      take(state, "brassKey");
      sfx.lockOpen();
      progress(`Brass-key lock open — ${locksOpen(state)} of 3.`);
      render();
      maybeReady();
    } else {
      sfx.denied();
      openPanel("keyhole", simplePanel("The brass keyhole",
        "A heavy keyhole with no key in sight. The keeper hid the brass key " +
        "somewhere a locked-in guest would eventually think to look — " +
        "the note's last line was about the vent."));
    }
    return;
  }
  if (id === "door") {
    if (allOpen(state)) {
      escape();
    } else {
      sfx.denied();
      const left = 3 - locksOpen(state);
      say(`The door does not move. ${left} lock${left === 1 ? "" : "s"} still hold${left === 1 ? "s" : ""} — keypad, dial rings, brass key.`);
      toast(`${locksOpen(state)} of 3 locks open.`);
    }
  }
}

function restart() {
  state = freshState();
  state.startedAt = Date.now();
  state.lastProgressAt = Date.now();
  keypadEntry = "";
  closePanel();
  endingEl.hidden = true;
  introEl.style.display = "none";
  say("The door has three locks. The room is keeping the answers.");
  render();
}

document.querySelector("#start-btn").addEventListener("click", () => {
  sfx.click();
  restart();
  toast("Locked in. Start with what catches your eye.");
});
document.querySelector("#restart-btn").addEventListener("click", () => {
  if (state.startedAt) restart();
});
document.querySelector("#hint-btn").addEventListener("click", () => {
  if (!state.startedAt || state.escapedAt) return;
  state.hintsUsed++;
  sfx.click();
  const hint = nextHint(state);
  say(`Hint: ${hint}`);
  toast(hint);
});
document.querySelector("#sound-btn").addEventListener("click", (event) => {
  soundOn = !soundOn;
  setSound(soundOn);
  event.target.textContent = soundOn ? "Sound on" : "Sound off";
  event.target.setAttribute("aria-pressed", String(soundOn));
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closePanel();
  if (!state.startedAt || state.escapedAt) return;
  if (event.key.toLowerCase() === "h" && panelKind === null) {
    document.querySelector("#hint-btn").click();
  }
  if (panelKind === "dial" && /^[123]$/.test(event.key)) onDialTurn(Number(event.key) - 1);
  if (panelKind === "keypad" && /^[0-9]$/.test(event.key)) onKeypadKey(event.key);
  if (panelKind === "keypad" && event.key === "Backspace") onKeypadKey("⌫");
});

setInterval(() => {
  if (!state.startedAt) return;
  const end = state.escapedAt || Date.now();
  const seconds = Math.floor((end - state.startedAt) / 1000);
  timerEl.textContent = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  const stalled = !state.escapedAt && panelKind === null && Date.now() - state.lastProgressAt > 90000;
  document.querySelector("#hint-btn").textContent = stalled ? "Hint (stuck?)" : "Hint";
}, 500);

render();
