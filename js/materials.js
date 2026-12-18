window.EchoGame = window.EchoGame || {};

window.EchoGame.Materials = {
  concrete: {
    id: 'concrete',
    name: 'Concrete',
    reflect: 0.90,
    transmit: 0.02,
    absorb: 0.08,
    scatter: 0.02,
    color: '#d8c8d0',
    lockedColor: '#7d6c75'
  },
  glass: {
    id: 'glass',
    name: 'Glass',
    reflect: 0.45,
    transmit: 0.50,
    absorb: 0.05,
    scatter: 0.06,
    color: '#8ce0ff',
    lockedColor: '#4c7c8f'
  },
  wood: {
    id: 'wood',
    name: 'Wood',
    reflect: 0.35,
    transmit: 0.45,
    absorb: 0.20,
    scatter: 0.20,
    color: '#d49a6a',
    lockedColor: '#825d3f'
  },
  foam: {
    id: 'foam',
    name: 'Acoustic Foam',
    reflect: 0.05,
    transmit: 0.08,
    absorb: 0.87,
    scatter: 0.35,
    color: '#9c6b86',
    lockedColor: '#5c3e4f'
  }
};

window.EchoGame.drawWall = function (ctx, wall, isHovered, isDragging, isSelected) {
  const mat = window.EchoGame.Materials[wall.material] || window.EchoGame.Materials.concrete;
  const x1 = wall.x1;
  const y1 = wall.y1;
  const x2 = wall.x2;
  const y2 = wall.y2;

  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;

  const isHighlighted = isHovered || isDragging || isSelected;
  const strokeColor = isHighlighted
    ? '#e1278a'
    : (wall.locked ? mat.lockedColor : mat.color);

  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = strokeColor;

  if (wall.material === 'concrete') {
    ctx.lineWidth = wall.motion ? 7 : 6;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  } else if (wall.material === 'glass') {
    ctx.lineWidth = 1.6;
    const offset = 2.5;
    ctx.beginPath();
    ctx.moveTo(x1 + nx * offset, y1 + ny * offset);
    ctx.lineTo(x2 + nx * offset, y2 + ny * offset);
    ctx.moveTo(x1 - nx * offset, y1 - ny * offset);
    ctx.lineTo(x2 - nx * offset, y2 - ny * offset);
    ctx.stroke();
  } else if (wall.material === 'wood') {
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 6]);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.setLineDash([]);
  } else if (wall.material === 'foam') {
    ctx.lineWidth = 4;
    ctx.setLineDash([2, 6]);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Subtle indicator for kinetic/moving locked walls
  if (wall.motion) {
    const cx = (x1 + x2) * 0.5;
    const cy = (y1 + y2) * 0.5;
    ctx.fillStyle = '#ff2a2a';
    ctx.beginPath();
    ctx.arc(cx, cy, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Blast door visual cue (red glowing lock when closed, faint dashed when open)
  if (wall.isDoor) {
    ctx.strokeStyle = wall.openTimer > 0 ? 'rgba(255, 196, 54, 0.22)' : '#ff4d4d';
    ctx.lineWidth = wall.openTimer > 0 ? 2 : 7;
    if (wall.openTimer > 0) ctx.setLineDash([4, 8]);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Draw center & rotation handles for movable walls when hovered, selected, or dragged
  if (!wall.locked && isHighlighted) {
    const cx = (x1 + x2) * 0.5;
    const cy = (y1 + y2) * 0.5;

    ctx.fillStyle = '#1a000c';
    ctx.strokeStyle = '#e1278a';
    ctx.lineWidth = 1.8;

    // Center drag handle
    ctx.beginPath();
    ctx.arc(cx, cy, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Endpoint rotation handles
    [
      [x1, y1],
      [x2, y2]
    ].forEach(function (pt) {
      ctx.beginPath();
      ctx.arc(pt[0], pt[1], 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
  }

  ctx.restore();
};

window.EchoGame.drawResonator = function (ctx, res, now) {
  ctx.save();
  const pulse = res.flash > 0 ? res.flash : 0;
  const r = res.radius + pulse * 6;

  // Outer aura
  const grad = ctx.createRadialGradient(res.x, res.y, 2, res.x, res.y, r + 10);
  grad.addColorStop(0, 'rgba(140, 224, 255, ' + (0.45 + pulse * 0.5) + ')');
  grad.addColorStop(1, 'rgba(140, 224, 255, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(res.x, res.y, r + 10, 0, Math.PI * 2);
  ctx.fill();

  // Ring
  ctx.strokeStyle = res.cooldown > 0 ? 'rgba(140, 224, 255, 0.35)' : '#8ce0ff';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(res.x, res.y, res.radius, 0, Math.PI * 2);
  ctx.stroke();

  // Inner diamond
  const d = 4.5 + Math.sin(now * 0.006) * 0.8;
  ctx.fillStyle = pulse > 0.2 ? '#ffffff' : '#8ce0ff';
  ctx.beginPath();
  ctx.moveTo(res.x, res.y - d);
  ctx.lineTo(res.x + d, res.y);
  ctx.lineTo(res.x, res.y + d);
  ctx.lineTo(res.x - d, res.y);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
};

window.EchoGame.drawJammer = function (ctx, jammer, now) {
  ctx.save();
  const pulse = 0.22 + Math.sin(now * 0.004) * 0.06;

  ctx.fillStyle = 'rgba(255, 42, 42, ' + (pulse * 0.35) + ')';
  ctx.beginPath();
  ctx.arc(jammer.x, jammer.y, jammer.radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 42, 42, 0.45)';
  ctx.lineWidth = 1.2;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.arc(jammer.x, jammer.y, jammer.radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Center X marker
  ctx.strokeStyle = 'rgba(255, 42, 42, 0.65)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(jammer.x - 5, jammer.y - 5);
  ctx.lineTo(jammer.x + 5, jammer.y + 5);
  ctx.moveTo(jammer.x + 5, jammer.y - 5);
  ctx.lineTo(jammer.x - 5, jammer.y + 5);
  ctx.stroke();

  ctx.restore();
};

window.EchoGame.drawPortal = function (ctx, portal, now) {
  ctx.save();
  const color = portal.color || '#c77dff';
  const pulse = portal.flash || 0;
  const r = (portal.radius || 16) + pulse * 7;
  const spin = now * 0.003 * (portal.pairIndex % 2 === 0 ? 1 : -1);

  const grad = ctx.createRadialGradient(portal.x, portal.y, 2, portal.x, portal.y, r + 12);
  grad.addColorStop(0, 'rgba(199, 125, 255, ' + (0.55 + pulse * 0.4) + ')');
  grad.addColorStop(1, 'rgba(199, 125, 255, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(portal.x, portal.y, r + 12, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = pulse > 0.25 ? '#ffffff' : color;
  ctx.lineWidth = 2.2;
  ctx.setLineDash([7, 5]);
  ctx.beginPath();
  ctx.arc(portal.x, portal.y, portal.radius || 16, spin, spin + Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(portal.x, portal.y, 3 + pulse * 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
};

window.EchoGame.drawAmplifier = function (ctx, amp, now) {
  ctx.save();
  const r = amp.radius || 18;
  const pulse = 0.25 + Math.sin(now * 0.005) * 0.08 + (amp.flash || 0) * 0.4;

  ctx.fillStyle = 'rgba(255, 209, 102, ' + (pulse * 0.45) + ')';
  ctx.beginPath();
  ctx.arc(amp.x, amp.y, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(amp.x, amp.y, r, 0, Math.PI * 2);
  ctx.stroke();

  // Plus icon inside
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(amp.x - 5, amp.y);
  ctx.lineTo(amp.x + 5, amp.y);
  ctx.moveTo(amp.x, amp.y - 5);
  ctx.lineTo(amp.x, amp.y + 5);
  ctx.stroke();
  ctx.restore();
};

window.EchoGame.drawSwitch = function (ctx, sw, doors, now) {
  ctx.save();
  const active = sw.activeTimer > 0;
  const color = active ? '#4ade80' : '#ffb703';

  // Draw subtle wire to linked door(s)
  if (doors && doors.length) {
    ctx.strokeStyle = active ? 'rgba(74, 222, 128, 0.35)' : 'rgba(255, 183, 3, 0.22)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 6]);
    doors.forEach(function (d) {
      if (d.doorId === sw.doorId) {
        const dcx = (d.x1 + d.x2) * 0.5;
        const dcy = (d.y1 + d.y2) * 0.5;
        ctx.beginPath();
        ctx.moveTo(sw.x, sw.y);
        ctx.lineTo(dcx, dcy);
        ctx.stroke();
      }
    });
    ctx.setLineDash([]);
  }

  ctx.fillStyle = active ? 'rgba(74, 222, 128, 0.25)' : 'rgba(255, 183, 3, 0.16)';
  ctx.beginPath();
  ctx.arc(sw.x, sw.y, sw.radius + 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
  ctx.stroke();

  // Countdown arc when active
  if (active && sw.duration > 0) {
    const frac = sw.activeTimer / sw.duration;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(sw.x, sw.y, sw.radius + 4, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(sw.x, sw.y, 3.5 + Math.sin(now * 0.006) * 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
};

window.EchoGame.drawSplitter = function (ctx, sp, now) {
  ctx.save();
  const r = sp.radius || 15;
  const pulse = sp.flash || 0;
  const color = '#2dd4bf';

  const grad = ctx.createRadialGradient(sp.x, sp.y, 2, sp.x, sp.y, r + 10);
  grad.addColorStop(0, 'rgba(45, 212, 191, ' + (0.4 + pulse * 0.45) + ')');
  grad.addColorStop(1, 'rgba(45, 212, 191, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(sp.x, sp.y, r + 10, 0, Math.PI * 2);
  ctx.fill();

  // Rotating equilateral prism triangle
  const rot = now * 0.0012;
  ctx.strokeStyle = pulse > 0.2 ? '#ffffff' : color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 3; i++) {
    const a = rot + (i / 3) * Math.PI * 2;
    const px = sp.x + Math.cos(a) * r;
    const py = sp.y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(sp.x, sp.y, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
};
