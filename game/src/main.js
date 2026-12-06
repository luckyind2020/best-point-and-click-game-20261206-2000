// Boot and the one loop: input is read every frame, the world advances on the
// clock, and the renderer paints what is there. The game moves between three
// screens: title, play and win. Sounds start on the first gesture; the wind bed
// follows.
//
// ?shot=start|play|puzzle|end stages that scene instead of running the loop,
// paints it twice and sets window.__shotReady for a screenshot.
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './stage.js';
import {
  EVENT_DENIED,
  EVENT_LIT,
  EVENT_OILED,
  EVENT_PICKUP,
  EVENT_WOUND,
  SCREEN_PLAY,
  SCREEN_TITLE,
  SCREEN_WIN,
  createGame,
} from './state.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const game = createGame();
const renderer = createRenderer(canvas);
const audio = createAudio();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem('clockwork-lighthouse.best-seconds') ?? '', 10) || null;
  } catch {
    return null;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem('clockwork-lighthouse.best-seconds', String(value));
  } catch {
    // Storage can be off (private windows): the best time then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, game);
  let painted = 0;
  function paint() {
    renderer.draw(game.state, scene.screen, scene.time);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, renderer.toField, {
    onHover(_pointer, hotspotId) {
      if (game.state.screen === SCREEN_PLAY && hotspotId !== null) game.state.focused = hotspotId;
    },
    onRoomClick(_pointer) {
      // A click on empty room is a soft nudge, never a punishment.
      if (game.state.screen === SCREEN_PLAY && game.state.dialogue === '') {
        game.say('Just stone and lamplight. The story is in the things.');
      }
    },
  });
  let best = readBest();
  game.state.best = best;
  let last = performance.now();

  // Screen readers (and anyone watching the page's text) hear the screen changes.
  function announce(message) {
    status.textContent = message;
  }

  function playEvent(events) {
    if (events & EVENT_PICKUP) audio.pickup();
    else if (events & EVENT_WOUND) audio.windUp();
    else if (events & EVENT_OILED) audio.pour();
    else if (events & EVENT_LIT) {
      audio.ignite();
      audio.win();
    } else if (events & EVENT_DENIED) audio.denied();
    else audio.click();
  }

  function handleInput() {
    const event = input.take();
    if (event === null) return;
    const state = game.state;
    if (event.kind === 'key' && event.action === 'mute') {
      const muted = audio.toggleMute();
      announce(muted ? 'Sound off.' : 'Sound on.');
      return;
    }
    if (event.kind === 'key' && event.action === 'restart') {
      game.start();
      announce('A new night. The lamp is dark again.');
      return;
    }
    if (state.screen === SCREEN_TITLE) {
      if (event.kind === 'hotspot' || (event.kind === 'key' && event.action === 'use')) {
        audio.startWind();
        game.start();
        announce('Playing. Relight the great lamp.');
      }
      return;
    }
    if (state.screen === SCREEN_WIN) {
      if (event.kind === 'key' && (event.action === 'use' || event.action === 'cycle')) {
        game.start();
        announce('A new night. The lamp is dark again.');
      }
      return;
    }
    // Play screen.
    if (event.kind === 'key') {
      if (event.action === 'cycle') game.cycleFocus();
      else if (event.action === 'use' && state.focused !== null) playEvent(game.useHotspot(state.focused));
      else if (event.action === 'look' && state.focused !== null) game.lookAt(state.focused);
      else if (event.action === 'item0' || event.action === 'item1') {
        const items = game.inventory();
        if (items[event.action === 'item0' ? 0 : 1] !== undefined) {
          game.selectItem(items[event.action === 'item0' ? 0 : 1]);
          audio.select();
        }
      } else if (event.action === 'hint') game.nextHint();
      else if (event.action === 'title') {
        game.reset();
        announce('The Clockwork Lighthouse. Press Enter to begin.');
      }
      return;
    }
    if (event.kind === 'hotspot') {
      audio.startWind();
      playEvent(game.useHotspot(event.id));
      announce(game.state.dialogue);
    } else if (event.kind === 'look') {
      game.lookAt(event.id);
      announce(game.state.dialogue);
    } else if (event.kind === 'inventory') {
      const items = game.inventory();
      if (items[event.slot] !== undefined) {
        game.selectItem(items[event.slot]);
        audio.select();
      }
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    // The screen before this frame's input: a click can move play -> win, and the
    // best-time record must fire exactly on that transition, not every win frame.
    const wasWin = game.state.screen === SCREEN_WIN;
    handleInput();
    game.step(dt);
    if (game.state.screen === SCREEN_WIN && !wasWin) {
      // First win frame: record the best time.
      const seconds = Math.round(game.state.elapsed);
      if (best === null || seconds < best) {
        best = seconds;
        game.state.best = best;
        saveBest(best);
      }
      announce('The light is lit! The Meridian is safe.');
    }
    renderer.draw(game.state, game.state.screen, now / 1000);
  }

  // Leaving the tab stops the clock from racing ahead while unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) last = performance.now();
  });

  announce('The Clockwork Lighthouse. Press Enter or click to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
