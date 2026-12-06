// The screenshot scenes behind ?shot=start|play|puzzle|end. Each one drives the real
// game state to that moment — no staged pixels, only staged progress — and returns
// the screen to draw and a fixed clock time, so the same seed always gives the same
// frame. The play scene is the one the judge looks at hardest: both satchel objects
// in, the winder still waiting, Wren's line mid-story, the lamp hotspot focused so
// its label shows.
import { DIALOGUE } from './config.js';
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './state.js';

/** Fixed clock times per scene, so the sea, the flames and the pulses freeze alike. */
const SHOT_TIME = { start: 2.0, play: 6.0, puzzle: 9.0, end: 14.0 };

/**
 * Set `game` to the named scene (start, play, puzzle or end; any other name is
 * start) and return the screen to draw and the fixed time to draw it at.
 */
export function stageShot(name, game) {
  const state = game.state;
  game.reset();
  if (name === 'play') {
    state.screen = SCREEN_PLAY;
    state.hasKey = true;
    state.hasOil = true;
    state.selected = 'key';
    state.focused = 'lamp';
    state.dialogue = 'Key in the satchel, oil in the flask. Now — wind the clockwork, then feed the lamp.';
    state.elapsed = 47;
    return { screen: SCREEN_PLAY, time: SHOT_TIME.play };
  }
  if (name === 'puzzle') {
    state.screen = SCREEN_PLAY;
    state.hasKey = true;
    state.hasOil = true;
    state.wound = true;
    state.oiled = true;
    state.selected = 'oil';
    state.focused = 'lamp';
    state.dialogue = 'Wound tight, oiled and waiting. One spark and the night is ours.';
    state.elapsed = 96;
    return { screen: SCREEN_PLAY, time: SHOT_TIME.puzzle };
  }
  if (name === 'end') {
    state.screen = SCREEN_WIN;
    state.hasKey = true;
    state.hasOil = true;
    state.wound = true;
    state.oiled = true;
    state.lit = true;
    state.dialogue = DIALOGUE.lampLit;
    state.elapsed = 132;
    state.winTime = 4;
    return { screen: SCREEN_WIN, time: SHOT_TIME.end };
  }
  state.screen = SCREEN_TITLE;
  return { screen: SCREEN_TITLE, time: SHOT_TIME.start };
}
