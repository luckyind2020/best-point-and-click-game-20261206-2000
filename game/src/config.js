// The Clockwork Lighthouse — every tuning number, colour and hotspot in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the window,
// so no rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720 };

// The lamp-room scene: one room, four hotspots. The key and the oil flask are the two
// objects that end up in the inventory strip; the winder and the lamp are what they are used on.
export const HOTSPOTS = [
  { id: 'key', label: 'Brass winding key', x: 212, y: 424, r: 34 },
  { id: 'oil', label: 'Flask of lamp oil', x: 1068, y: 452, r: 34 },
  { id: 'winder', label: 'Clockwork winder', x: 640, y: 528, r: 40 },
  { id: 'lamp', label: 'The great lamp', x: 640, y: 296, r: 64 },
  // A look-only hotspot: the ship out at sea never leaves the scene, so three
  // hotspots stay visible even once the key and the oil are in the satchel.
  { id: 'ship', label: 'The Meridian, out at sea', x: 930, y: 252, r: 38 },
];

// Inventory slots in the bottom strip (screen space of the 1280x720 field).
// Slots are 44 px so the name label fits below them inside the 648..720 strip.
export const INVENTORY = { x: 24, y: 652, slot: 44, gap: 12 };

export const PALETTE = {
  backdrop: '#141824',
  wall: '#262c3f',
  wallDark: '#1d2233',
  floor: '#4a3524',
  floorDark: '#3a2a1c',
  floorLine: '#2e2115',
  wood: '#6b4a2c',
  woodLight: '#8a6238',
  brass: '#c9973f',
  brassLight: '#e8c168',
  brassDark: '#8a6420',
  glass: '#bcd8e8',
  glassGlow: '#ffd98a',
  flame: '#ffb347',
  flameCore: '#fff3c4',
  parchment: '#efe3c2',
  parchmentDark: '#d9c69a',
  ink: '#2b2118',
  text: '#f2ead6',
  muted: '#a8a294',
  teal: '#2e7f7a',
  tealDark: '#1f5a57',
  skin: '#e8b98a',
  hair: '#5a3a22',
  skyTop: '#141c38',
  skyMid: '#3a2f5e',
  skyHorizon: '#e8823a',
  sea: '#16324a',
  seaLight: '#2a5a78',
  gold: '#f2c94c',
  panel: '#1c2133',
  panelEdge: '#c9973f',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best (fastest) finish is kept between visits (this browser only). */
export const BEST_KEY = 'clockwork-lighthouse.best-seconds';

export const DIALOGUE = {
  intro: 'The great lamp is dark, and the Meridian is due past the rocks by midnight. I need the winding key and the lamp oil.',
  keyTaken: 'A brass winding key, warm from the bench. It fits the clockwork winder.',
  keyAlready: 'The key is already in my satchel.',
  oilTaken: 'Lamp oil, thick and amber. The wick will drink this up.',
  oilAlready: 'I already have the oil flask.',
  winderNoKey: 'The winder will not turn by hand. It needs its brass key.',
  winderDone: 'Click-click-click… the clockwork wakes. The gears remember their song.',
  winderAlready: 'Wound tight. The clockwork hums, ready.',
  lampDry: 'The lamp is dry as bone. It needs oil before it can burn.',
  lampOiled: 'I pour the oil in, slow and steady. The wick drinks it up.',
  lampNeedsWind: 'The lamp is oiled, but the clockwork stands still. Wind it first, or the beam will not turn.',
  lampLit: 'One spark — and the night is ours.',
  lookKey: 'Old Marta\'s key. She wound this lamp for forty years before me.',
  lookOil: 'Whale oil, or near enough. It smells of the sea.',
  lookWinder: 'Brass gears and a crank. Turn it, and the lamp turns with it.',
  lookLamp: 'The great lamp. Dark now — but only for a little while longer.',
  lookShip: 'The Meridian, three-masted, her masthead lamp lit. She is counting on my light.',
  hint0: 'Hint: the brass key lies on the workbench, left.',
  hint1: 'Hint: the oil flask waits in the cupboard, right.',
  hint2: 'Hint: wind the clockwork with the key, then oil the lamp.',
  hint3: 'Hint: click the lamp once it is oiled and wound — one spark lights it.',
};

export const WIN_LINES = [
  'The beam sweeps the sea, gold over black water.',
  'Out past the rocks, the Meridian turns for home.',
  'Wren, keeper of the Clockwork Lighthouse, smiles.',
  'The night is lit. The morning can wait.',
];
