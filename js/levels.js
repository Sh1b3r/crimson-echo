window.EchoGame = window.EchoGame || {};

window.EchoGame.Shapes = {
  circle: {
    id: 'circle',
    label: 'CIRCLE',
    svg: '<svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="11"/></svg>'
  },
  triangle: {
    id: 'triangle',
    label: 'TRIANGLE',
    svg: '<svg viewBox="0 0 36 36"><polygon points="18,6 30,28 6,28"/></svg>'
  },
  square: {
    id: 'square',
    label: 'SQUARE',
    svg: '<svg viewBox="0 0 36 36"><rect x="8" y="8" width="20" height="20"/></svg>'
  },
  crescent: {
    id: 'crescent',
    label: 'CRESCENT',
    svg: '<svg viewBox="0 0 36 36"><path d="M23 7a11 11 0 1 0 0 22 8.5 8.5 0 0 1 0-22z"/></svg>'
  },
  diamond: {
    id: 'diamond',
    label: 'DIAMOND',
    svg: '<svg viewBox="0 0 36 36"><polygon points="18,5 31,18 18,31 5,18"/></svg>'
  },
  hexagon: {
    id: 'hexagon',
    label: 'HEXAGON',
    svg: '<svg viewBox="0 0 36 36"><polygon points="18,6 29,12 29,24 18,30 7,24 7,12"/></svg>'
  },
  star: {
    id: 'star',
    label: 'STAR',
    svg: '<svg viewBox="0 0 36 36"><polygon points="18,5 21.5,13.5 31,14.2 23.8,20.2 26,29.5 18,24.5 10,29.5 12.2,20.2 5,14.2 14.5,13.5"/></svg>'
  },
  cross: {
    id: 'cross',
    label: 'CROSS',
    svg: '<svg viewBox="0 0 36 36"><polygon points="14,6 22,6 22,14 30,14 30,22 22,22 22,30 14,30 14,22 6,22 6,14 14,14"/></svg>'
  }
};

window.EchoGame.ShapeKeys = Object.keys(window.EchoGame.Shapes);

window.EchoGame.buildTargetSegments = function (shapeType, cx, cy, radius) {
  const segments = [];

  function addPolyline(pts, closed) {
    for (let i = 0; i < pts.length - 1; i++) {
      segments.push({
        x1: pts[i].x,
        y1: pts[i].y,
        x2: pts[i + 1].x,
        y2: pts[i + 1].y,
        litAlpha: 0
      });
    }
    if (closed && pts.length > 2) {
      segments.push({
        x1: pts[pts.length - 1].x,
        y1: pts[pts.length - 1].y,
        x2: pts[0].x,
        y2: pts[0].y,
        litAlpha: 0
      });
    }
  }

  function subdivideEdge(p1, p2, steps) {
    const pts = [];
    for (let i = 0; i < steps; i++) {
      const t = i / steps;
      pts.push({
        x: p1.x + (p2.x - p1.x) * t,
        y: p1.y + (p2.y - p1.y) * t
      });
    }
    return pts;
  }

  function buildPolygon(corners, stepsPerEdge) {
    let pts = [];
    for (let i = 0; i < corners.length; i++) {
      const next = corners[(i + 1) % corners.length];
      pts = pts.concat(subdivideEdge(corners[i], next, stepsPerEdge));
    }
    addPolyline(pts, true);
  }

  if (shapeType === 'circle') {
    const count = 24;
    const pts = [];
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      pts.push({ x: cx + Math.cos(a) * radius, y: cy + Math.sin(a) * radius });
    }
    addPolyline(pts, true);
  } else if (shapeType === 'triangle') {
    buildPolygon([
      { x: cx, y: cy - radius * 1.1 },
      { x: cx + radius * 1.0, y: cy + radius * 0.85 },
      { x: cx - radius * 1.0, y: cy + radius * 0.85 }
    ], 8);
  } else if (shapeType === 'square') {
    const r = radius * 0.88;
    buildPolygon([
      { x: cx - r, y: cy - r },
      { x: cx + r, y: cy - r },
      { x: cx + r, y: cy + r },
      { x: cx - r, y: cy + r }
    ], 6);
  } else if (shapeType === 'diamond') {
    buildPolygon([
      { x: cx, y: cy - radius * 1.12 },
      { x: cx + radius * 0.92, y: cy },
      { x: cx, y: cy + radius * 1.12 },
      { x: cx - radius * 0.92, y: cy }
    ], 6);
  } else if (shapeType === 'hexagon') {
    const corners = [];
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 + (i / 6) * Math.PI * 2;
      corners.push({ x: cx + Math.cos(a) * radius, y: cy + Math.sin(a) * radius });
    }
    buildPolygon(corners, 4);
  } else if (shapeType === 'star') {
    const corners = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
      const r = i % 2 === 0 ? radius * 1.08 : radius * 0.48;
      corners.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
    }
    buildPolygon(corners, 2);
  } else if (shapeType === 'cross') {
    const a = radius * 0.34;
    const b = radius * 0.98;
    buildPolygon([
      { x: cx - a, y: cy - b }, { x: cx + a, y: cy - b },
      { x: cx + a, y: cy - a }, { x: cx + b, y: cy - a },
      { x: cx + b, y: cy + a }, { x: cx + a, y: cy + a },
      { x: cx + a, y: cy + b }, { x: cx - a, y: cy + b },
      { x: cx - a, y: cy + a }, { x: cx - b, y: cy + a },
      { x: cx - b, y: cy - a }, { x: cx - a, y: cy - a }
    ], 2);
  } else if (shapeType === 'crescent') {
    const pts = [];
    const outerSteps = 14;
    for (let i = 0; i <= outerSteps; i++) {
      const a = -Math.PI * 0.65 + (i / outerSteps) * (Math.PI * 1.3);
      pts.push({ x: cx + Math.cos(a) * radius, y: cy + Math.sin(a) * radius });
    }
    const innerSteps = 10;
    for (let i = innerSteps - 1; i >= 1; i--) {
      const a = -Math.PI * 0.55 + (i / innerSteps) * (Math.PI * 1.1);
      pts.push({
        x: cx + radius * 0.38 + Math.cos(a) * (radius * 0.78),
        y: cy + Math.sin(a) * (radius * 0.82)
      });
    }
    addPolyline(pts, true);
  }

  return segments;
};

function hashString(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randRange(rng, min, max) {
  return min + rng() * (max - min);
}

function pick(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}

window.EchoGame.getShapeChoices = function (correctShape, seedStr) {
  const rng = mulberry32(hashString(String(seedStr || correctShape)));
  const pool = window.EchoGame.ShapeKeys.filter(function (k) { return k !== correctShape; });
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = pool[i];
    pool[i] = pool[j];
    pool[j] = tmp;
  }
  const choices = [correctShape, pool[0], pool[1], pool[2]];
  for (let i = choices.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = choices[i];
    choices[i] = choices[j];
    choices[j] = tmp;
  }
  return choices;
};

function makeWall(cx, cy, halfLen, angle, material, locked, extra) {
  const dx = Math.cos(angle) * halfLen;
  const dy = Math.sin(angle) * halfLen;
  const wall = {
    x1: Math.max(0.05, Math.min(0.95, cx - dx)),
    y1: Math.max(0.08, Math.min(0.92, cy - dy)),
    x2: Math.max(0.05, Math.min(0.95, cx + dx)),
    y2: Math.max(0.08, Math.min(0.92, cy + dy)),
    material: material,
    locked: !!locked
  };
  if (extra) {
    Object.keys(extra).forEach(function (k) { wall[k] = extra[k]; });
  }
  return wall;
}

const ADJECTIVES = ['CRIMSON', 'SILENT', 'HOLLOW', 'PHANTOM', 'VECTOR', 'SPECTRAL', 'SONIC', 'OBSIDIAN', 'PULSE', 'RESONANT', 'QUANTUM', 'SHADOW'];
const NOUNS = ['CHAMBER', 'VAULT', 'GATE', 'CORRIDOR', 'RELAY', 'PRISM', 'SHUTTER', 'NEXUS', 'SPIRE', 'ECHO', 'REACTOR', 'MIRROR'];

// Generates focused single-mechanic practice levels (05–25) OR multi-mechanic combo levels (26–50 & Daily)
function buildStructuredLevel(id, focus, tier, seedStr, isDaily) {
  const rng = mulberry32(hashString(seedStr));
  const shapes = window.EchoGame.ShapeKeys;
  const shape = shapes[(id * 3 + Math.floor(rng() * shapes.length)) % shapes.length];

  const flipX = id > 10 ? rng() > 0.5 : false;
  const emitX = flipX ? randRange(rng, 0.78, 0.85) : randRange(rng, 0.15, 0.22);
  const emitY = randRange(rng, 0.28, 0.72);
  const targX = flipX ? randRange(rng, 0.18, 0.28) : randRange(rng, 0.72, 0.82);
  const targY = randRange(rng, 0.28, 0.72);
  const midX = (emitX + targX) * 0.5;

  const walls = [];
  const resonators = [];
  const jammers = [];
  const portals = [];
  const amplifiers = [];
  const switches = [];
  const splitters = [];
  const decoys = [];
  let targetMotion = null;
  let hintKey = '';

  // --- SINGLE-MECHANIC FOCUSED CHAPTERS (Warmup -> Practice -> Twist) ---
  if (focus === 'RESONATOR') {
    walls.push(makeWall(midX, 0.50, randRange(rng, 0.16, 0.22), Math.PI * 0.5, 'concrete', true));
    resonators.push({ x: targX, y: targY > 0.5 ? 0.22 : 0.78, radius: 11 });
    if (id >= 6) {
      resonators.push({ x: flipX ? Math.max(0.08, targX - 0.10) : Math.min(0.92, targX + 0.10), y: targY, radius: 11 });
    }
    walls.push(makeWall(0.45, 0.18, 0.09, 0.1, 'concrete', false));
    walls.push(makeWall(0.55, 0.82, 0.09, -0.1, 'concrete', false));
  } else if (focus === 'PORTAL') {
    walls.push(makeWall(midX, 0.50, 0.36, Math.PI * 0.5, 'concrete', true));
    const p1Y = id === 8 ? emitY : (emitY > 0.5 ? 0.26 : 0.74);
    const p2Y = randRange(rng, 0.30, 0.70);
    portals.push({ x: midX + (flipX ? 0.14 : -0.14), y: p1Y, radius: 17, pairId: 'A', pairIndex: 0, color: '#c77dff' });
    portals.push({ x: midX + (flipX ? -0.13 : 0.13), y: p2Y, radius: 17, pairId: 'A', pairIndex: 1, color: '#c77dff' });
    walls.push(makeWall(midX + (flipX ? 0.18 : -0.18), 0.18, 0.09, 0.25, 'concrete', false));
    walls.push(makeWall(targX, 0.82, 0.09, -0.1, 'concrete', false));
  } else if (focus === 'DOOR') {
    walls.push(makeWall(midX, 0.20, 0.14, Math.PI * 0.5, 'concrete', true));
    walls.push(makeWall(midX, 0.80, 0.14, Math.PI * 0.5, 'concrete', true));
    walls.push(makeWall(midX, 0.50, 0.16, Math.PI * 0.5, 'concrete', true, { isDoor: true, doorId: 'D1', openTimer: 0 }));
    const swY = emitY > 0.5 ? 0.22 : 0.78;
    switches.push({ x: midX + (flipX ? 0.15 : -0.15), y: swY, radius: 12, doorId: 'D1', duration: 5.5, activeTimer: 0 });
    if (id === 13) {
      walls.push(makeWall(midX + (flipX ? -0.12 : 0.12), 0.50, 0.18, Math.PI * 0.5, 'glass', true));
    }
    walls.push(makeWall(0.50, 0.16, 0.09, 0.1, 'concrete', false));
    walls.push(makeWall(0.50, 0.84, 0.09, -0.1, 'concrete', false));
  } else if (focus === 'AMPLIFIER') {
    walls.push(makeWall(midX, 0.50, 0.22, Math.PI * 0.5, 'concrete', true));
    amplifiers.push({ x: midX, y: 0.22, radius: 18 });
    if (id >= 15) {
      amplifiers.push({ x: midX, y: 0.78, radius: 18 });
    }
    walls.push(makeWall(midX + (flipX ? 0.16 : -0.16), 0.16, 0.09, 0.3, 'concrete', false));
    walls.push(makeWall(midX + (flipX ? -0.16 : 0.16), 0.84, 0.09, -0.3, 'concrete', false));
  } else if (focus === 'KINETIC') {
    const isRot = id === 18;
    walls.push(makeWall(midX, 0.50, 0.18, isRot ? 0 : Math.PI * 0.5, 'concrete', true, {
      motion: isRot
        ? { type: 'rotate', speed: 1.0, phase: 0 }
        : { type: 'slide', ampX: 0, ampY: 0.22, speed: 1.35, phase: 0 }
    }));
    if (id === 19) {
      walls.push(makeWall(midX + (flipX ? -0.12 : 0.12), 0.50, 0.14, Math.PI * 0.5, 'glass', true, {
        motion: { type: 'slide', ampX: 0, ampY: 0.20, speed: 1.5, phase: Math.PI }
      }));
    }
    walls.push(makeWall(0.50, 0.16, 0.09, 0, 'concrete', false));
    walls.push(makeWall(0.50, 0.84, 0.09, 0, 'concrete', false));
  } else if (focus === 'JAMMER') {
    jammers.push({ x: midX, y: 0.50, radius: id === 20 ? 58 : 48 });
    if (id === 21) {
      walls.push(makeWall(midX + (flipX ? 0.14 : -0.14), 0.50, 0.20, Math.PI * 0.5, 'glass', true));
    } else if (id === 22) {
      jammers.push({ x: midX + (flipX ? -0.12 : 0.12), y: 0.28, radius: 40 });
    }
    walls.push(makeWall(0.46, 0.18, 0.09, 0.15, 'concrete', false));
    walls.push(makeWall(0.54, 0.82, 0.09, -0.15, 'concrete', false));
  } else if (focus === 'DRIFT') {
    targetMotion = {
      ampX: id === 23 ? 0 : 0.025,
      ampY: 0.09,
      speed: 0.85
    };
    walls.push(makeWall(midX, 0.50, 0.18, Math.PI * 0.5, id === 25 ? 'glass' : 'concrete', true));
    walls.push(makeWall(0.46, 0.18, 0.09, 0, 'concrete', false));
    walls.push(makeWall(0.54, 0.82, 0.09, 0, 'concrete', false));

  // --- COMBINATION CHAPTERS (Levels 26–50 & Daily) ---
  } else if (focus === 'COMBO_PORTAL_RESONATOR') {
    walls.push(makeWall(midX, 0.50, 0.36, Math.PI * 0.5, 'concrete', true));
    portals.push({ x: midX + (flipX ? 0.15 : -0.15), y: randRange(rng, 0.24, 0.76), radius: 17, pairId: 'A', pairIndex: 0, color: '#c77dff' });
    portals.push({ x: midX + (flipX ? -0.13 : 0.13), y: randRange(rng, 0.28, 0.72), radius: 17, pairId: 'A', pairIndex: 1, color: '#c77dff' });
    resonators.push({ x: flipX ? Math.max(0.08, targX - 0.10) : Math.min(0.92, targX + 0.10), y: targY, radius: 11 });
    walls.push(makeWall(0.46, 0.17, 0.09, 0.2, 'concrete', false));
    walls.push(makeWall(0.54, 0.83, 0.09, -0.2, 'concrete', false));
  } else if (focus === 'COMBO_SPLITTER_PRISM') {
    hintKey = id === 27 ? 'hintSplitter' : '';
    walls.push(makeWall(midX, 0.50, 0.20, Math.PI * 0.5, 'concrete', true));
    splitters.push({ x: midX, y: 0.22, radius: 15 });
    splitters.push({ x: midX, y: 0.78, radius: 15 });
    walls.push(makeWall(0.46, 0.14, 0.09, 0.1, 'concrete', false));
    walls.push(makeWall(0.54, 0.86, 0.09, -0.1, 'glass', false));
  } else if (focus === 'COMBO_DECOY_HUNT') {
    hintKey = id === 28 ? 'hintDecoy' : '';
    walls.push(makeWall(midX, 0.50, 0.18, Math.PI * 0.5, 'glass', true));
    const decoyShape = shapes[(shapes.indexOf(shape) + 2) % shapes.length];
    const decoyY = targY > 0.5 ? 0.26 : 0.74;
    decoys.push({ shape: decoyShape, x: targX, y: decoyY, radius: 46 });
    splitters.push({ x: midX, y: 0.24, radius: 15 });
    walls.push(makeWall(0.48, 0.17, 0.09, 0, 'concrete', false));
    walls.push(makeWall(0.52, 0.83, 0.09, 0, 'concrete', false));
  } else if (focus === 'COMBO_DOOR_AMP') {
    walls.push(makeWall(midX, 0.20, 0.14, Math.PI * 0.5, 'concrete', true));
    walls.push(makeWall(midX, 0.80, 0.14, Math.PI * 0.5, 'concrete', true));
    walls.push(makeWall(midX, 0.50, 0.16, Math.PI * 0.5, 'concrete', true, { isDoor: true, doorId: 'D1', openTimer: 0 }));
    switches.push({ x: midX + (flipX ? 0.16 : -0.16), y: emitY > 0.5 ? 0.22 : 0.78, radius: 12, doorId: 'D1', duration: 5.5, activeTimer: 0 });
    amplifiers.push({ x: midX + (flipX ? -0.12 : 0.12), y: 0.50, radius: 18 });
    walls.push(makeWall(0.48, 0.16, 0.09, 0.1, 'concrete', false));
    walls.push(makeWall(0.52, 0.84, 0.09, -0.1, 'glass', false));
  } else if (focus === 'COMBO_KINETIC_JAMMER') {
    const isRot = rng() > 0.5;
    walls.push(makeWall(midX, 0.50, 0.17, isRot ? 0 : Math.PI * 0.5, 'concrete', true, {
      motion: isRot
        ? { type: 'rotate', speed: randRange(rng, 0.85, 1.3), phase: randRange(rng, 0, 6) }
        : { type: 'slide', ampX: 0, ampY: 0.22, speed: randRange(rng, 1.15, 1.65), phase: randRange(rng, 0, 6) }
    }));
    jammers.push({ x: midX + (flipX ? 0.14 : -0.14), y: emitY > 0.5 ? 0.26 : 0.74, radius: 46 });
    resonators.push({ x: targX, y: targY > 0.5 ? 0.24 : 0.76, radius: 11 });
    walls.push(makeWall(0.48, 0.16, 0.09, 0, 'concrete', false));
    walls.push(makeWall(0.52, 0.84, 0.09, 0, 'concrete', false));
  } else {
    // MASTER HYBRID (Portals + Kinetic + Amplifiers/Resonators + Drifting Target)
    walls.push(makeWall(midX, 0.50, 0.17, Math.PI * 0.5, 'concrete', true, {
      motion: { type: 'slide', ampX: 0, ampY: 0.20, speed: 1.3, phase: randRange(rng, 0, 6) }
    }));
    portals.push({ x: midX + (flipX ? 0.16 : -0.16), y: 0.24, radius: 16, pairId: 'A', pairIndex: 0, color: '#c77dff' });
    portals.push({ x: flipX ? Math.max(0.08, targX - 0.10) : Math.min(0.92, targX + 0.10), y: targY, radius: 16, pairId: 'A', pairIndex: 1, color: '#c77dff' });
    amplifiers.push({ x: midX, y: 0.80, radius: 17 });
    if (tier >= 4) {
      jammers.push({ x: midX + (flipX ? -0.12 : 0.12), y: 0.30, radius: 42 });
    }
    if (tier >= 5 || rng() > 0.5) {
      targetMotion = { ampX: 0.02, ampY: 0.06, speed: 0.85 };
    }
    if (tier >= 5 && rng() > 0.45) {
      const decoyShape = shapes[(shapes.indexOf(shape) + 3) % shapes.length];
      decoys.push({ shape: decoyShape, x: targX, y: targY > 0.5 ? 0.24 : 0.76, radius: 44 });
    }
    walls.push(makeWall(0.48, 0.16, 0.09, 0.1, 'concrete', false));
    walls.push(makeWall(0.52, 0.84, 0.09, -0.1, 'glass', false));
  }

  // First-encounter mechanic hints
  if (id === 5) hintKey = 'hintResonator';
  else if (id === 8) hintKey = 'hintPortal';
  else if (id === 11) hintKey = 'hintDoor';
  else if (id === 14) hintKey = 'hintAmplifier';
  else if (id === 17) hintKey = 'hintKinetic';
  else if (id === 20) hintKey = 'hintJammer';
  else if (id === 23) hintKey = 'hintDrift';

  const radius = Math.round(52 - tier * 1.2);
  const parPulses = Math.min(16, 8 + tier * 2);
  const name = pick(rng, ADJECTIVES) + ' ' + pick(rng, NOUNS);

  return {
    id: id,
    tier: tier,
    tierName: isDaily ? 'DAILY CONTRACT' : focus.replace(/_/g, ' '),
    name: name,
    isDaily: !!isDaily,
    hintKey: hintKey,
    parPulses: parPulses,
    emitter: { x: emitX, y: emitY },
    target: { shape: shape, x: targX, y: targY, radius: radius, motion: targetMotion },
    walls: walls,
    resonators: resonators,
    jammers: jammers,
    portals: portals,
    amplifiers: amplifiers,
    switches: switches,
    splitters: splitters,
    decoys: decoys
  };
}

// 50 Levels:
// 01–04: Pure Materials Warmup (Concrete, Glass, Wood, Foam)
// 05–07: Resonator Relay (Intro + 2 practice)
// 08–10: Acoustic Portals (Intro + 2 practice)
// 11–13: Switches & Blast Doors (Intro + 2 practice)
// 14–16: Amplifiers (Intro + 2 practice)
// 17–19: Kinetic Shutters (Intro + 2 practice)
// 20–22: Jammer Zones (Intro + 2 practice)
// 23–25: Drifting Targets (Intro + 2 practice)
// 26–50: Multi-Mechanic Combinations & Master Chambers
window.EchoGame.Levels = (function () {
  const list = [
    {
      id: 1, tier: 1, tierName: 'WARMUP', name: 'FIRST ECHO', hintKey: 'hintBasics', parPulses: 8,
      emitter: { x: 0.22, y: 0.50 },
      target: { shape: 'circle', x: 0.74, y: 0.50, radius: 52, motion: null },
      walls: [
        { x1: 0.44, y1: 0.20, x2: 0.62, y2: 0.20, material: 'concrete', locked: false },
        { x1: 0.44, y1: 0.80, x2: 0.62, y2: 0.80, material: 'concrete', locked: false }
      ],
      resonators: [], jammers: [], portals: [], amplifiers: [], switches: [], splitters: [], decoys: []
    },
    {
      id: 2, tier: 1, tierName: 'WARMUP', name: 'CORNER BOUNCE', parPulses: 8,
      emitter: { x: 0.20, y: 0.68 },
      target: { shape: 'triangle', x: 0.76, y: 0.34, radius: 52, motion: null },
      walls: [
        { x1: 0.48, y1: 0.34, x2: 0.48, y2: 0.78, material: 'concrete', locked: true },
        { x1: 0.36, y1: 0.18, x2: 0.56, y2: 0.18, material: 'concrete', locked: false },
        { x1: 0.64, y1: 0.78, x2: 0.82, y2: 0.78, material: 'concrete', locked: false }
      ],
      resonators: [], jammers: [], portals: [], amplifiers: [], switches: []
    },
    {
      id: 3, tier: 1, tierName: 'MATERIALS', name: 'REFRACTION GATE', parPulses: 9,
      emitter: { x: 0.18, y: 0.50 },
      target: { shape: 'square', x: 0.76, y: 0.50, radius: 50, motion: null },
      walls: [
        { x1: 0.46, y1: 0.22, x2: 0.46, y2: 0.78, material: 'glass', locked: true },
        { x1: 0.58, y1: 0.20, x2: 0.76, y2: 0.20, material: 'concrete', locked: false },
        { x1: 0.58, y1: 0.80, x2: 0.76, y2: 0.80, material: 'concrete', locked: false }
      ],
      resonators: [], jammers: [], portals: [], amplifiers: [], switches: []
    },
    {
      id: 4, tier: 1, tierName: 'MATERIALS', name: 'DIFFUSED SIGNAL', parPulses: 9,
      emitter: { x: 0.20, y: 0.70 },
      target: { shape: 'crescent', x: 0.75, y: 0.32, radius: 50, motion: null },
      walls: [
        { x1: 0.46, y1: 0.44, x2: 0.46, y2: 0.86, material: 'wood', locked: true },
        { x1: 0.26, y1: 0.24, x2: 0.44, y2: 0.18, material: 'concrete', locked: false },
        { x1: 0.62, y1: 0.72, x2: 0.80, y2: 0.72, material: 'foam', locked: false }
      ],
      resonators: [], jammers: [], portals: [], amplifiers: [], switches: []
    }
  ];

  // Chapters introducing each mechanic for 3 levels in a row (05–25)
  const chapterFocus = [
    'RESONATOR', 'RESONATOR', 'RESONATOR', // 05–07
    'PORTAL', 'PORTAL', 'PORTAL',          // 08–10
    'DOOR', 'DOOR', 'DOOR',                // 11–13
    'AMPLIFIER', 'AMPLIFIER', 'AMPLIFIER', // 14–16
    'KINETIC', 'KINETIC', 'KINETIC',       // 17–19
    'JAMMER', 'JAMMER', 'JAMMER',          // 20–22
    'DRIFT', 'DRIFT', 'DRIFT'              // 23–25
  ];

  for (let i = 5; i <= 25; i++) {
    const focus = chapterFocus[i - 5];
    const tier = Math.ceil(i / 10);
    list.push(buildStructuredLevel(i, focus, tier, 'CRIMSON_CHAPTER_' + i + '_V4', false));
  }

  // Combination & Master levels (26–50)
  const comboPool = [
    'COMBO_PORTAL_RESONATOR',
    'COMBO_SPLITTER_PRISM',
    'COMBO_DECOY_HUNT',
    'COMBO_DOOR_AMP',
    'COMBO_KINETIC_JAMMER',
    'MASTER_HYBRID'
  ];

  for (let i = 26; i <= 50; i++) {
    const tier = Math.ceil(i / 10);
    const focus = i >= 43 ? 'MASTER_HYBRID' : comboPool[(i - 26) % comboPool.length];
    list.push(buildStructuredLevel(i, focus, tier, 'CRIMSON_COMBO_' + i + '_V5', false));
  }

  return list;
})();

window.EchoGame.getBlitzLevel = function (roundNum) {
  const pool = ['RESONATOR', 'PORTAL', 'AMPLIFIER', 'COMBO_SPLITTER_PRISM', 'COMBO_PORTAL_RESONATOR', 'COMBO_DECOY_HUNT'];
  const focus = pool[Math.floor(Math.random() * pool.length)];
  const tier = Math.min(4, 1 + Math.floor(roundNum / 3));
  const lvl = buildStructuredLevel(roundNum, focus, tier, 'BLITZ_' + Date.now() + '_' + roundNum + '_' + Math.random(), false);
  lvl.isBlitz = true;
  lvl.name = 'BLITZ #' + roundNum;
  return lvl;
};

window.EchoGame.getTodayDateKey = function () {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return y + '-' + m + '-' + d;
};

window.EchoGame.getDailyLevel = function (dateKey) {
  const key = dateKey || window.EchoGame.getTodayDateKey();
  const rng = mulberry32(hashString('DAILY_FOCUS_' + key));
  const pool = ['COMBO_PORTAL_RESONATOR', 'COMBO_DOOR_AMP', 'COMBO_KINETIC_JAMMER', 'MASTER_HYBRID'];
  const focus = pool[Math.floor(rng() * pool.length)];
  const tier = 2 + Math.floor(rng() * 3);
  const lvl = buildStructuredLevel(0, focus, tier, 'CRIMSON_DAILY_' + key + '_V4', true);
  lvl.dateKey = key;
  return lvl;
};
