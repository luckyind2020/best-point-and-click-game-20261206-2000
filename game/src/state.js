// The game's rules and state, with no drawing and no browser in it: the keeper's
// satchel, the four hotspots, the little puzzle (key winds the clockwork, oil feeds
// the lamp, a lit lamp wins) and the dialogue line each action earns. step() only
// advances the win fanfare; everything else happens on a click or a key.
//
// The puzzle, in one line: take the key, take the oil, wind the clockwork, oil the
// lamp, light the lamp. Every step can be done in any order that makes sense, and
// every wrong order answers with a line instead of failing.
import { DIALOGUE, HOTSPOTS, WIN_LINES } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';

export const EVENT_PICKUP = 1;
export const EVENT_WOUND = 2;
export const EVENT_OILED = 4;
export const EVENT_LIT = 8;
export const EVENT_DENIED = 16;
export const EVENT_SELECT = 32;

/** Which hotspots are visible right now (taken objects leave the scene). */
function visibleHotspots(state) {
  return HOTSPOTS.filter((spot) => {
    if (spot.id === 'key' && state.hasKey) return false;
    if (spot.id === 'oil' && state.hasOil) return false;
    return true;
  });
}

export function createGame() {
  const state = {
    screen: SCREEN_TITLE,
    hasKey: false,
    hasOil: false,
    wound: false,
    oiled: false,
    lit: false,
    // What the dialogue bar says, and who says it.
    dialogue: DIALOGUE.intro,
    speaker: 'Wren',
    // The inventory item the player has picked up to use ('key' | 'oil' | null).
    selected: null,
    // The hotspot Tab has focused (an id, or null).
    focused: null,
    hintIndex: 0,
    // Seconds since play began (for the best-time record) and since the win.
    elapsed: 0,
    winTime: 0,
    best: null,
  };

  function reset() {
    state.screen = SCREEN_TITLE;
    state.hasKey = false;
    state.hasOil = false;
    state.wound = false;
    state.oiled = false;
    state.lit = false;
    state.dialogue = DIALOGUE.intro;
    state.speaker = 'Wren';
    state.selected = null;
    state.focused = null;
    state.hintIndex = 0;
    state.elapsed = 0;
    state.winTime = 0;
  }

  function start() {
    reset();
    state.screen = SCREEN_PLAY;
  }

  function say(text, speaker) {
    state.dialogue = text;
    state.speaker = speaker || 'Wren';
  }

  /** The two objects in the satchel, in strip order. */
  function inventory() {
    const items = [];
    if (state.hasKey) items.push('key');
    if (state.hasOil) items.push('oil');
    return items;
  }

  function useHotspot(id) {
    if (state.screen !== SCREEN_PLAY) return 0;
    if (id === 'key') {
      if (state.hasKey) {
        say(DIALOGUE.keyAlready);
        return EVENT_DENIED;
      }
      state.hasKey = true;
      state.selected = 'key';
      say(DIALOGUE.keyTaken);
      return EVENT_PICKUP;
    }
    if (id === 'oil') {
      if (state.hasOil) {
        say(DIALOGUE.oilAlready);
        return EVENT_DENIED;
      }
      state.hasOil = true;
      state.selected = 'oil';
      say(DIALOGUE.oilTaken);
      return EVENT_PICKUP;
    }
    if (id === 'winder') {
      if (state.wound) {
        say(DIALOGUE.winderAlready);
        return EVENT_DENIED;
      }
      if (!state.hasKey) {
        say(DIALOGUE.winderNoKey);
        return EVENT_DENIED;
      }
      state.wound = true;
      say(DIALOGUE.winderDone);
      return EVENT_WOUND;
    }
    if (id === 'ship') {
      // A look-only hotspot: using it is the same as looking at it.
      say(DIALOGUE.lookShip);
      return EVENT_SELECT;
    }
    if (id === 'lamp') {
      if (state.lit) return 0;
      if (!state.oiled) {
        if (!state.hasOil) {
          say(DIALOGUE.lampDry);
          return EVENT_DENIED;
        }
        state.oiled = true;
        say(DIALOGUE.lampOiled);
        return EVENT_OILED;
      }
      if (!state.wound) {
        say(DIALOGUE.lampNeedsWind);
        return EVENT_DENIED;
      }
      state.lit = true;
      state.screen = SCREEN_WIN;
      state.winTime = 0;
      say(DIALOGUE.lampLit);
      return EVENT_LIT;
    }
    return 0;
  }

  /** A look (right-click, or the L key on the focused hotspot): a line, no progress. */
  function lookAt(id) {
    if (state.screen !== SCREEN_PLAY) return 0;
    if (id === 'key') say(DIALOGUE.lookKey);
    else if (id === 'oil') say(DIALOGUE.lookOil);
    else if (id === 'winder') say(DIALOGUE.lookWinder);
    else if (id === 'lamp') say(DIALOGUE.lookLamp);
    else if (id === 'ship') say(DIALOGUE.lookShip);
    else return 0;
    return EVENT_SELECT;
  }

  function selectItem(item) {
    if (!inventory().includes(item)) return 0;
    state.selected = state.selected === item ? null : item;
    return EVENT_SELECT;
  }

  function cycleFocus() {
    const spots = visibleHotspots(state);
    if (spots.length === 0) return;
    const index = spots.findIndex((spot) => spot.id === state.focused);
    state.focused = spots[(index + 1) % spots.length].id;
  }

  function nextHint() {
    const hints = [DIALOGUE.hint0, DIALOGUE.hint1, DIALOGUE.hint2, DIALOGUE.hint3];
    say(hints[state.hintIndex % hints.length], 'Hint');
    state.hintIndex += 1;
    return EVENT_SELECT;
  }

  /** Advance the clock; the win fanfare runs on it. Returns nothing. */
  function step(dt) {
    if (state.screen === SCREEN_PLAY) state.elapsed += dt;
    if (state.screen === SCREEN_WIN) state.winTime += dt;
  }

  return {
    state,
    reset,
    start,
    say,
    inventory,
    visibleHotspots: () => visibleHotspots(state),
    useHotspot,
    lookAt,
    selectItem,
    cycleFocus,
    nextHint,
    step,
    WIN_LINES,
  };
}
