window.EchoGame = window.EchoGame || {};

window.EchoGame.Editor = (function () {
  let active = false;
  let tool = 'concrete';
  let targetShape = 'circle';
  let wallDraft = null;

  let data = createBlankLevel();

  function createBlankLevel() {
    return {
      id: 999,
      tier: 1,
      tierName: 'CUSTOM',
      name: 'CUSTOM SECTOR',
      isCustom: true,
      parPulses: 10,
      emitter: { x: 0.20, y: 0.50 },
      target: { shape: 'circle', x: 0.78, y: 0.50, radius: 50, motion: null },
      walls: [
        { x1: 0.46, y1: 0.20, x2: 0.62, y2: 0.20, material: 'concrete', locked: false }
      ],
      resonators: [],
      jammers: [],
      portals: [],
      amplifiers: [],
      switches: [],
      splitters: [],
      decoys: []
    };
  }

  function isActive() { return active; }
  function setActive(v) { active = !!v; wallDraft = null; }
  function setTool(t) { tool = t; wallDraft = null; }
  function getTool() { return tool; }
  function setTargetShape(s) { targetShape = s; data.target.shape = s; }
  function getLevelData() { return JSON.parse(JSON.stringify(data)); }
  function resetLevel() { data = createBlankLevel(); targetShape = 'circle'; }

  function encodeLevel() {
    const compact = {
      e: [round3(data.emitter.x), round3(data.emitter.y)],
      t: [data.target.shape, round3(data.target.x), round3(data.target.y)],
      w: data.walls.map(function (w) { return [round3(w.x1), round3(w.y1), round3(w.x2), round3(w.y2), w.material[0], w.locked ? 1 : 0]; }),
      r: data.resonators.map(function (o) { return [round3(o.x), round3(o.y)]; }),
      p: data.portals.map(function (o) { return [round3(o.x), round3(o.y)]; }),
      a: data.amplifiers.map(function (o) { return [round3(o.x), round3(o.y)]; }),
      s: data.splitters.map(function (o) { return [round3(o.x), round3(o.y)]; }),
      j: data.jammers.map(function (o) { return [round3(o.x), round3(o.y)]; })
    };
    return 'CE1_' + btoa(JSON.stringify(compact));
  }

  function decodeLevel(code) {
    if (!code || !code.startsWith('CE1_')) throw new Error('Invalid Crimson Echo level code');
    const c = JSON.parse(atob(code.slice(4).trim()));
    const matMap = { c: 'concrete', g: 'glass', w: 'wood', f: 'foam' };
    const lvl = createBlankLevel();
    lvl.emitter = { x: c.e[0], y: c.e[1] };
    lvl.target = { shape: c.t[0], x: c.t[1], y: c.t[2], radius: 50, motion: null };
    lvl.walls = (c.w || []).map(function (w) {
      return { x1: w[0], y1: w[1], x2: w[2], y2: w[3], material: matMap[w[4]] || 'concrete', locked: !!w[5] };
    });
    lvl.resonators = (c.r || []).map(function (o) { return { x: o[0], y: o[1], radius: 11 }; });
    lvl.portals = (c.p || []).map(function (o, i) {
      return { x: o[0], y: o[1], radius: 17, pairId: 'A', pairIndex: i, color: '#c77dff' };
    });
    lvl.amplifiers = (c.a || []).map(function (o) { return { x: o[0], y: o[1], radius: 18 }; });
    lvl.splitters = (c.s || []).map(function (o) { return { x: o[0], y: o[1], radius: 15 }; });
    lvl.jammers = (c.j || []).map(function (o) { return { x: o[0], y: o[1], radius: 48 }; });
    data = lvl;
    targetShape = lvl.target.shape;
    return getLevelData();
  }

  function round3(n) { return Math.round(n * 1000) / 1000; }

  function handlePointerDown(x, y, w, h) {
    const nx = Math.max(0.05, Math.min(0.95, x / w));
    const ny = Math.max(0.08, Math.min(0.92, y / h));

    if (tool === 'emitter') {
      data.emitter.x = nx;
      data.emitter.y = ny;
    } else if (tool === 'target') {
      data.target.x = nx;
      data.target.y = ny;
      data.target.shape = targetShape;
    } else if (tool === 'resonator') {
      data.resonators.push({ x: nx, y: ny, radius: 11 });
    } else if (tool === 'portal') {
      if (data.portals.length >= 2) data.portals.shift();
      data.portals.push({ x: nx, y: ny, radius: 17, pairId: 'A', pairIndex: data.portals.length, color: '#c77dff' });
    } else if (tool === 'amplifier') {
      data.amplifiers.push({ x: nx, y: ny, radius: 18 });
    } else if (tool === 'splitter') {
      data.splitters.push({ x: nx, y: ny, radius: 15 });
    } else if (tool === 'jammer') {
      data.jammers.push({ x: nx, y: ny, radius: 48 });
    } else if (tool === 'erase') {
      eraseNearest(nx, ny);
    } else if (tool === 'concrete' || tool === 'glass' || tool === 'wood' || tool === 'foam' || tool === 'locked') {
      wallDraft = { x1: nx, y1: ny, x2: nx, y2: ny, material: tool === 'locked' ? 'concrete' : tool, locked: tool === 'locked' };
    }
  }

  function handlePointerMove(x, y, w, h) {
    if (!wallDraft) return;
    wallDraft.x2 = Math.max(0.05, Math.min(0.95, x / w));
    wallDraft.y2 = Math.max(0.08, Math.min(0.92, y / h));
  }

  function handlePointerUp() {
    if (!wallDraft) return;
    const len = Math.hypot(wallDraft.x2 - wallDraft.x1, wallDraft.y2 - wallDraft.y1);
    if (len > 0.03) {
      data.walls.push(wallDraft);
    }
    wallDraft = null;
  }

  function eraseNearest(nx, ny) {
    const thresh = 0.045;
    data.walls = data.walls.filter(function (w) {
      const mx = (w.x1 + w.x2) * 0.5, my = (w.y1 + w.y2) * 0.5;
      return Math.hypot(mx - nx, my - ny) > thresh;
    });
    ['resonators', 'portals', 'amplifiers', 'splitters', 'jammers'].forEach(function (key) {
      data[key] = data[key].filter(function (o) { return Math.hypot(o.x - nx, o.y - ny) > thresh; });
    });
  }

  function draw(ctx, w, h, now) {
    ctx.save();
    ctx.fillStyle = '#0a0005';
    ctx.fillRect(0, 0, w, h);

    // Subtle editor grid
    ctx.strokeStyle = 'rgba(225, 39, 138, 0.08)';
    ctx.lineWidth = 1;
    const step = 40;
    for (let gx = 0; gx < w; gx += step) {
      ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke();
    }
    for (let gy = 0; gy < h; gy += step) {
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
    }

    // Draw target silhouette outline clearly in editor
    const segs = window.EchoGame.buildTargetSegments(data.target.shape, data.target.x * w, data.target.y * h, data.target.radius);
    ctx.strokeStyle = 'rgba(225, 39, 138, 0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    segs.forEach(function (s) { ctx.moveTo(s.x1, s.y1); ctx.lineTo(s.x2, s.y2); });
    ctx.stroke();

    // Draw gadgets
    data.jammers.forEach(function (j) { window.EchoGame.drawJammer(ctx, { x: j.x * w, y: j.y * h, radius: j.radius }, now); });
    data.amplifiers.forEach(function (a) { window.EchoGame.drawAmplifier(ctx, { x: a.x * w, y: a.y * h, radius: a.radius, flash: 0 }, now); });
    data.splitters.forEach(function (s) { window.EchoGame.drawSplitter(ctx, { x: s.x * w, y: s.y * h, radius: s.radius, flash: 0 }, now); });
    data.resonators.forEach(function (r) { window.EchoGame.drawResonator(ctx, { x: r.x * w, y: r.y * h, radius: r.radius, cooldown: 0, flash: 0 }, now); });
    data.portals.forEach(function (p) { window.EchoGame.drawPortal(ctx, { x: p.x * w, y: p.y * h, radius: p.radius, pairIndex: p.pairIndex, color: p.color, flash: 0 }, now); });

    // Draw walls
    data.walls.forEach(function (wall) {
      window.EchoGame.drawWall(ctx, { x1: wall.x1 * w, y1: wall.y1 * h, x2: wall.x2 * w, y2: wall.y2 * h, material: wall.material, locked: wall.locked }, false, false, false);
    });

    if (wallDraft) {
      window.EchoGame.drawWall(ctx, { x1: wallDraft.x1 * w, y1: wallDraft.y1 * h, x2: wallDraft.x2 * w, y2: wallDraft.y2 * h, material: wallDraft.material, locked: wallDraft.locked }, true, false, false);
    }

    // Emitter
    ctx.fillStyle = '#ff2a2a';
    ctx.beginPath();
    ctx.arc(data.emitter.x * w, data.emitter.y * h, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  return {
    isActive: isActive,
    setActive: setActive,
    setTool: setTool,
    getTool: getTool,
    setTargetShape: setTargetShape,
    getLevelData: getLevelData,
    resetLevel: resetLevel,
    encodeLevel: encodeLevel,
    decodeLevel: decodeLevel,
    handlePointerDown: handlePointerDown,
    handlePointerMove: handlePointerMove,
    handlePointerUp: handlePointerUp,
    draw: draw
  };
})();
