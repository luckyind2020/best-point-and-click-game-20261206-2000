// Mouse and keyboard input. A click is hit-tested in playfield coordinates (the
// renderer owns the scale): a hotspot, an inventory slot, or the room itself.
// Right-click looks instead of using. Tab cycles the hotspots, Enter uses the
// focused one, 1/2 pick a satchel item, H asks for a hint, R restarts, M mutes.
import { HOTSPOTS, INVENTORY } from './config.js';

export function createInput(canvas, toField, hooks) {
  let pointer = { x: 0, y: 0 };
  let clicked = null;
  let looked = null;
  let inventoryClick = -1;
  let keyAction = null;

  function fieldOf(event) {
    return toField(event.clientX, event.clientY);
  }

  function hotspotAt(p) {
    for (const spot of HOTSPOTS) {
      const dx = p.x - spot.x;
      const dy = p.y - spot.y;
      if (dx * dx + dy * dy <= spot.r * spot.r) return spot.id;
    }
    return null;
  }

  function inventorySlotAt(p) {
    if (p.y < INVENTORY.y || p.y > INVENTORY.y + INVENTORY.slot + 16) return -1;
    for (let slot = 0; slot < 2; slot += 1) {
      const sx = INVENTORY.x + 78 + slot * (INVENTORY.slot + INVENTORY.gap);
      if (p.x >= sx && p.x <= sx + INVENTORY.slot) return slot;
    }
    return -1;
  }

  canvas.addEventListener('pointermove', (event) => {
    pointer = fieldOf(event);
    hooks.onHover(pointer, hotspotAt(pointer));
  });
  canvas.addEventListener('pointerdown', (event) => {
    const p = fieldOf(event);
    pointer = p;
    if (event.button === 2) {
      looked = hotspotAt(p);
      return;
    }
    const slot = inventorySlotAt(p);
    if (slot >= 0) {
      inventoryClick = slot;
      return;
    }
    clicked = hotspotAt(p);
    if (clicked === null) hooks.onRoomClick(p);
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    switch (event.code) {
      case 'Tab':
        event.preventDefault();
        keyAction = 'cycle';
        break;
      case 'Enter':
      case 'Space':
        event.preventDefault();
        keyAction = 'use';
        break;
      case 'KeyL':
        keyAction = 'look';
        break;
      case 'Digit1':
        keyAction = 'item0';
        break;
      case 'Digit2':
        keyAction = 'item1';
        break;
      case 'KeyH':
        keyAction = 'hint';
        break;
      case 'KeyR':
        keyAction = 'restart';
        break;
      case 'KeyM':
        keyAction = 'mute';
        break;
      case 'Escape':
        keyAction = 'title';
        break;
      default:
        return;
    }
    event.preventDefault();
  });
  window.addEventListener('blur', () => {
    pointer = { x: -1, y: -1 };
  });

  return {
    pointer: () => pointer,
    /** The click/press since the last call, as one small object (or null). */
    take() {
      const out = clicked !== null
        ? { kind: 'hotspot', id: clicked }
        : looked !== null
          ? { kind: 'look', id: looked }
          : inventoryClick >= 0
            ? { kind: 'inventory', slot: inventoryClick }
            : keyAction !== null
              ? { kind: 'key', action: keyAction }
              : null;
      clicked = null;
      looked = null;
      inventoryClick = -1;
      keyAction = null;
      return out;
    },
  };
}
