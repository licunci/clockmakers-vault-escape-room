// The room's memory: what you carry, what you have opened, and how the
// keeper's three locks are coming along. Everything the puzzles agree on
// lives here so the scene, the panels and the hints never disagree.

export const ITEMS = {
  note: { icon: "✉", name: "Torn note" },
  gear: { icon: "⚙", name: "Small gear" },
  screwdriver: { icon: "🪛", name: "Screwdriver" },
  brassKey: { icon: "🗝", name: "Brass key" },
};

export const KEYPAD_CODE = "3142";
export const DIAL_TARGET = ["☾", "★", "☀"];
export const DIAL_SYMBOLS = ["☀", "☾", "★", "♞"];
export const CLOCK_TARGET = { hour: 11, minute: 5 };

export function freshState() {
  return {
    startedAt: null,
    escapedAt: null,
    hintsUsed: 0,
    clicks: 0,
    lastProgressAt: 0,
    inventory: [],
    selected: null,
    flags: {
      noteTaken: false,
      paintingSeen: false,
      windowSeen: false,
      rugLifted: false,
      ventOpen: false,
      gearTaken: false,
      gearFitted: false,
      tuneHeard: false,
    },
    locks: { keypad: false, dial: false, key: false },
    dial: [0, 0, 0],
    clock: { hour: 6, minute: 30 },
  };
}

export function give(state, item) {
  if (!state.inventory.includes(item)) state.inventory.push(item);
}

export function take(state, item) {
  state.inventory = state.inventory.filter((held) => held !== item);
  if (state.selected === item) state.selected = null;
}

export function locksOpen(state) {
  return Object.values(state.locks).filter(Boolean).length;
}

export function allOpen(state) {
  return locksOpen(state) === 3;
}

// The hint ladder follows the intended chain, so a hint always names the
// next thing the room is waiting for rather than spoiling the whole room.
export function nextHint(state) {
  const f = state.flags;
  if (!f.noteTaken) return "The keeper's coat still hangs by the door. Search its pocket.";
  if (!f.paintingSeen) return "Look closely at the painting above the desk — its clock never lies.";
  if (!f.gearTaken) return "Set the wall clock to the time in the painting. Something small will drop.";
  if (!f.gearFitted) return "The music box on the desk is missing a gear. Yours might fit.";
  if (!f.tuneHeard) return "Wind the music box and watch which notes light up, in order.";
  if (!state.locks.keypad) return "The tune lit four notes. Their order is the keypad code.";
  if (!f.windowSeen) return "The stained-glass window shows three symbols in a row. Read them left to right.";
  if (!state.locks.dial) return "Turn each dial ring until it matches the window: moon, star, sun.";
  if (!f.rugLifted) return "One corner of the rug sits higher than the rest. Lift it.";
  if (!f.ventOpen) return "A screwdriver and four vent screws — you know the rest.";
  if (!state.inventory.includes("brassKey") && !state.locks.key) {
    return "Reach into the open vent. The keeper hid something heavy there.";
  }
  if (!state.locks.key) return "Select the brass key, then click the keyhole on the door.";
  return "All three locks are open. Click the door and walk out.";
}

export function rating(state) {
  const seconds = Math.max(1, Math.round((state.escapedAt - state.startedAt) / 1000));
  if (state.hintsUsed === 0 && seconds < 360) return "Master of the Vault";
  if (state.hintsUsed <= 2) return "Keeper's Equal";
  if (state.hintsUsed <= 5) return "Resourceful Guest";
  return "Out, and that's what matters";
}
