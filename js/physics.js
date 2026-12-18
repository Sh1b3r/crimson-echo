window.EchoGame = window.EchoGame || {};

window.EchoGame.Physics = (function () {
  const MAX_BOUNCES = 4;
  const MIN_ENERGY = 0.05;
  const MAX_PARTICLES = 2500;
  const PARTICLE_SPEED = 480; // px per second

  function segmentIntersect(x1, y1, x2, y2, x3, y3, x4, y4) {
    const denom = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
    if (Math.abs(denom) < 1e-7) return null;

    const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / denom;
    const u = -((x1 - x2) * (y1 - y3) - (y1 - y2) * (x1 - x3)) / denom;

    if (t >= 0 && t <= 1 && u >= 0 && u <= 1) {
      return {
        t: t,
        x: x1 + t * (x2 - x1),
        y: y1 + t * (y2 - y1)
      };
    }
    return null;
  }

  function rotateVec(vx, vy, angle) {
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    return {
      x: vx * c - vy * s,
      y: vx * s + vy * c
    };
  }

  function createPulse(emitterX, emitterY, count, energyMult, speedMult, colorType, beamAngle, beamSpread) {
    const particles = [];
    const n = count || 420;
    const eMult = energyMult || 1.0;
    const sMult = speedMult || 1.0;
    const spd = PARTICLE_SPEED * sMult;
    const isBeam = typeof beamAngle === 'number' && typeof beamSpread === 'number';

    for (let i = 0; i < n; i++) {
      let angle;
      if (isBeam) {
        const frac = n > 1 ? (i / (n - 1)) - 0.5 : 0;
        angle = beamAngle + frac * beamSpread + (Math.random() - 0.5) * 0.008;
      } else {
        angle = (i / n) * Math.PI * 2 + (Math.random() - 0.5) * 0.005;
      }
      particles.push({
        x: emitterX,
        y: emitterY,
        px: emitterX,
        py: emitterY,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        energy: eMult,
        bounces: 0,
        colorType: colorType || 'pink',
        portalCooldown: 0,
        amplified: false,
        splitDone: false
      });
    }
    return particles;
  }

  function updateDynamicWalls(walls, elapsedSec, width, height, dt) {
    for (let i = 0; i < walls.length; i++) {
      const w = walls[i];
      if (w.isDoor && w.openTimer > 0) {
        w.openTimer = Math.max(0, w.openTimer - dt);
      }
      if (!w.motion) continue;

      if (w.motion.type === 'slide') {
        const offset = Math.sin(elapsedSec * w.motion.speed + (w.motion.phase || 0));
        const dx = w.motion.ampX * width * offset;
        const dy = w.motion.ampY * height * offset;
        w.x1 = w.baseX1 + dx;
        w.y1 = w.baseY1 + dy;
        w.x2 = w.baseX2 + dx;
        w.y2 = w.baseY2 + dy;
      } else if (w.motion.type === 'rotate') {
        const cx = (w.baseX1 + w.baseX2) * 0.5;
        const cy = (w.baseY1 + w.baseY2) * 0.5;
        const halfLen = Math.hypot(w.baseX2 - w.baseX1, w.baseY2 - w.baseY1) * 0.5;
        const baseAngle = Math.atan2(w.baseY2 - w.baseY1, w.baseX2 - w.baseX1);
        const angle = baseAngle + elapsedSec * w.motion.speed + (w.motion.phase || 0);
        w.x1 = cx - Math.cos(angle) * halfLen;
        w.y1 = cy - Math.sin(angle) * halfLen;
        w.x2 = cx + Math.cos(angle) * halfLen;
        w.y2 = cy + Math.sin(angle) * halfLen;
      }
    }
  }

  function stepParticles(particles, dt, env, bounds, impactGlows, callbacks) {
    const walls = env.walls;
    const targetSegments = env.targetSegments;
    const decoySegments = env.decoySegments || [];
    const resonators = env.resonators || [];
    const jammers = env.jammers || [];
    const portals = env.portals || [];
    const amplifiers = env.amplifiers || [];
    const switches = env.switches || [];
    const splitters = env.splitters || [];

    const nextParticles = [];
    const Materials = window.EchoGame.Materials;
    const spawned = [];

    for (let r = 0; r < resonators.length; r++) {
      if (resonators[r].cooldown > 0) resonators[r].cooldown = Math.max(0, resonators[r].cooldown - dt);
      if (resonators[r].flash > 0) resonators[r].flash = Math.max(0, resonators[r].flash - dt * 2.4);
    }
    for (let pt = 0; pt < portals.length; pt++) {
      if (portals[pt].cooldown > 0) portals[pt].cooldown = Math.max(0, portals[pt].cooldown - dt);
      if (portals[pt].flash > 0) portals[pt].flash = Math.max(0, portals[pt].flash - dt * 2.4);
    }
    for (let a = 0; a < amplifiers.length; a++) {
      if (amplifiers[a].flash > 0) amplifiers[a].flash = Math.max(0, amplifiers[a].flash - dt * 2.6);
    }
    for (let sw = 0; sw < switches.length; sw++) {
      if (switches[sw].activeTimer > 0) switches[sw].activeTimer = Math.max(0, switches[sw].activeTimer - dt);
    }
    for (let sp = 0; sp < splitters.length; sp++) {
      if (splitters[sp].flash > 0) splitters[sp].flash = Math.max(0, splitters[sp].flash - dt * 2.6);
    }

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (p.portalCooldown > 0) p.portalCooldown = Math.max(0, p.portalCooldown - dt);

      let decay = 0.23;

      // Jammer zones drain energy & scramble ray angle
      for (let j = 0; j < jammers.length; j++) {
        const jam = jammers[j];
        if (Math.hypot(p.x - jam.x, p.y - jam.y) <= jam.radius) {
          decay += 1.45;
          const v = rotateVec(p.vx, p.vy, (Math.random() - 0.5) * 0.14);
          p.vx = v.x;
          p.vy = v.y;
          break;
        }
      }

      p.energy -= dt * decay;
      if (p.energy < MIN_ENERGY || p.bounces > MAX_BOUNCES) continue;

      const nx = p.x + p.vx * dt;
      const ny = p.y + p.vy * dt;

      // Check Prism Splitters (split incoming ray into 3 fanned teal rays)
      if (!p.splitDone && splitters.length > 0) {
        let didSplit = false;
        for (let spIdx = 0; spIdx < splitters.length; spIdx++) {
          const sp = splitters[spIdx];
          if (Math.hypot(nx - sp.x, ny - sp.y) <= sp.radius + 2) {
            sp.flash = 1.0;
            const angles = [-0.46, 0, 0.46];
            for (let k = 0; k < angles.length; k++) {
              const v = rotateVec(p.vx, p.vy, angles[k]);
              spawned.push({
                x: sp.x + (v.x / PARTICLE_SPEED) * (sp.radius + 3),
                y: sp.y + (v.y / PARTICLE_SPEED) * (sp.radius + 3),
                px: sp.x,
                py: sp.y,
                vx: v.x,
                vy: v.y,
                energy: Math.min(1.2, p.energy * 0.88 + 0.12),
                bounces: p.bounces,
                colorType: 'teal',
                portalCooldown: p.portalCooldown,
                amplified: p.amplified,
                splitDone: true
              });
            }
            if (callbacks && callbacks.onSplitterHit) callbacks.onSplitterHit(sp.x, sp.y);
            didSplit = true;
            break;
          }
        }
        if (didSplit) continue;
      }

      // Check Amplifiers (boost energy & restore 1 bounce)
      if (!p.amplified) {
        for (let a = 0; a < amplifiers.length; a++) {
          const amp = amplifiers[a];
          if (Math.hypot(nx - amp.x, ny - amp.y) <= amp.radius) {
            p.energy = Math.min(1.55, p.energy + 0.55);
            p.bounces = Math.max(0, p.bounces - 1);
            p.amplified = true;
            p.colorType = 'gold';
            amp.flash = 1.0;
            if (callbacks && callbacks.onAmplifierHit) callbacks.onAmplifierHit(amp.x, amp.y);
            break;
          }
        }
      }

      // Check Switches (open linked Blast Doors)
      for (let swIdx = 0; swIdx < switches.length; swIdx++) {
        const sw = switches[swIdx];
        if (Math.hypot(nx - sw.x, ny - sw.y) <= sw.radius + 3) {
          const wasClosed = sw.activeTimer <= 0.2;
          sw.activeTimer = sw.duration;
          for (let w = 0; w < walls.length; w++) {
            if (walls[w].isDoor && walls[w].doorId === sw.doorId) {
              walls[w].openTimer = sw.duration;
            }
          }
          if (wasClosed && callbacks && callbacks.onSwitchHit) {
            callbacks.onSwitchHit(sw.x, sw.y);
          }
        }
      }

      // Check Portals (absorb wave and unleash a full violet echo wave from paired exit)
      if (p.portalCooldown <= 0 && portals.length >= 2) {
        let teleported = false;
        for (let pt = 0; pt < portals.length; pt++) {
          const entry = portals[pt];
          if (Math.hypot(nx - entry.x, ny - entry.y) <= entry.radius + 5) {
            for (let k = 0; k < portals.length; k++) {
              if (k !== pt && portals[k].pairId === entry.pairId) {
                const exit = portals[k];
                if (entry.cooldown <= 0) {
                  entry.cooldown = 0.55;
                  exit.cooldown = 0.55;
                  entry.flash = 1.0;
                  exit.flash = 1.0;
                  const burst = createPulse(
                    exit.x,
                    exit.y,
                    240,
                    Math.min(1.25, p.energy + 0.45),
                    1.05,
                    'violet'
                  );
                  for (let b = 0; b < burst.length; b++) {
                    burst[b].portalCooldown = 0.25;
                    spawned.push(burst[b]);
                  }
                  if (callbacks && callbacks.onPortalHit) callbacks.onPortalHit(exit.x, exit.y);
                }
                teleported = true;
                break;
              }
            }
          }
          if (teleported) break;
        }
        if (teleported) continue;
      }

      // Check Resonators (re-emit 360° burst)
      let triggeredRes = false;
      for (let r = 0; r < resonators.length; r++) {
        const res = resonators[r];
        if (res.cooldown <= 0 && Math.hypot(nx - res.x, ny - res.y) <= res.radius + 3) {
          res.cooldown = 1.05;
          res.flash = 1.0;
          const burst = createPulse(res.x, res.y, 190, Math.min(1.0, p.energy + 0.35), 1.0, 'cyan');
          for (let b = 0; b < burst.length; b++) spawned.push(burst[b]);
          if (callbacks && callbacks.onResonatorHit) callbacks.onResonatorHit(res.x, res.y);
          triggeredRes = true;
          break;
        }
      }
      if (triggeredRes) continue;

      // Reflect off canvas bounds (weak chamber echo)
      if (nx <= 0 || nx >= bounds.width) {
        if (p.bounces + 1 <= MAX_BOUNCES && p.energy * 0.25 >= MIN_ENERGY) {
          nextParticles.push({
            x: Math.max(1, Math.min(bounds.width - 1, nx)),
            y: p.y,
            px: p.x,
            py: p.y,
            vx: -p.vx,
            vy: p.vy,
            energy: p.energy * 0.25,
            bounces: p.bounces + 1,
            colorType: p.colorType,
            portalCooldown: p.portalCooldown,
            amplified: p.amplified
          });
        }
        continue;
      }
      if (ny <= 0 || ny >= bounds.height) {
        if (p.bounces + 1 <= MAX_BOUNCES && p.energy * 0.25 >= MIN_ENERGY) {
          nextParticles.push({
            x: p.x,
            y: Math.max(1, Math.min(bounds.height - 1, ny)),
            px: p.x,
            py: p.y,
            vx: p.vx,
            vy: -p.vy,
            energy: p.energy * 0.25,
            bounces: p.bounces + 1,
            colorType: p.colorType,
            portalCooldown: p.portalCooldown,
            amplified: p.amplified
          });
        }
        continue;
      }

      let closestHit = null;
      let hitType = null;
      let hitObj = null;

      // Check active (closed) walls
      for (let w = 0; w < walls.length; w++) {
        const wall = walls[w];
        if (wall.isDoor && wall.openTimer > 0) continue; // Open blast door lets sound pass!
        const hit = segmentIntersect(p.x, p.y, nx, ny, wall.x1, wall.y1, wall.x2, wall.y2);
        if (hit && (!closestHit || hit.t < closestHit.t)) {
          closestHit = hit;
          hitType = 'wall';
          hitObj = wall;
        }
      }

      // Check target contour segments
      for (let s = 0; s < targetSegments.length; s++) {
        const seg = targetSegments[s];
        const hit = segmentIntersect(p.x, p.y, nx, ny, seg.x1, seg.y1, seg.x2, seg.y2);
        if (hit && (!closestHit || hit.t < closestHit.t)) {
          closestHit = hit;
          hitType = 'target';
          hitObj = seg;
        }
      }

      // Check decoy contour segments (false silhouettes)
      for (let d = 0; d < decoySegments.length; d++) {
        const seg = decoySegments[d];
        const hit = segmentIntersect(p.x, p.y, nx, ny, seg.x1, seg.y1, seg.x2, seg.y2);
        if (hit && (!closestHit || hit.t < closestHit.t)) {
          closestHit = hit;
          hitType = 'decoy';
          hitObj = seg;
        }
      }

      if (!closestHit) {
        p.px = p.x;
        p.py = p.y;
        p.x = nx;
        p.y = ny;
        nextParticles.push(p);
        continue;
      }

      const sdx = hitObj.x2 - hitObj.x1;
      const sdy = hitObj.y2 - hitObj.y1;
      const slen = Math.hypot(sdx, sdy) || 1;
      let normX = -sdy / slen;
      let normY = sdx / slen;
      if (p.vx * normX + p.vy * normY > 0) {
        normX = -normX;
        normY = -normY;
      }

      if (hitType === 'decoy') {
        hitObj.litAlpha = Math.max(hitObj.litAlpha, 0.72);
        if (callbacks && callbacks.onDecoyHit) callbacks.onDecoyHit();
        continue;
      }

      if (hitType === 'target') {
        hitObj.litAlpha = Math.max(hitObj.litAlpha, Math.min(1.0, 0.55 + p.energy * 0.65));
        impactGlows.push({ x: closestHit.x, y: closestHit.y, alpha: 1.0 });
        if (callbacks && callbacks.onTargetHit) callbacks.onTargetHit(p.energy);

        const dot = p.vx * normX + p.vy * normY;
        const rvx = p.vx - 2 * dot * normX;
        const rvy = p.vy - 2 * dot * normY;
        const scattered = rotateVec(rvx, rvy, (Math.random() - 0.5) * 0.08);
        const newEnergy = p.energy * 0.45;
        if (newEnergy >= MIN_ENERGY && p.bounces + 1 <= MAX_BOUNCES) {
          nextParticles.push({
            x: closestHit.x + normX * 1.5,
            y: closestHit.y + normY * 1.5,
            px: closestHit.x,
            py: closestHit.y,
            vx: scattered.x,
            vy: scattered.y,
            energy: newEnergy,
            bounces: p.bounces + 1,
            colorType: p.colorType,
            portalCooldown: p.portalCooldown,
            amplified: p.amplified
          });
        }
        continue;
      }

      const mat = Materials[hitObj.material] || Materials.concrete;
      if (callbacks && callbacks.onWallHit && p.energy > 0.45 && Math.random() < 0.08) {
        callbacks.onWallHit(closestHit.x, closestHit.y, hitObj.material);
      }

      if (mat.reflect > 0.02 && p.bounces + 1 <= MAX_BOUNCES) {
        const refEnergy = p.energy * mat.reflect;
        if (refEnergy >= MIN_ENERGY) {
          const dot = p.vx * normX + p.vy * normY;
          const rvx = p.vx - 2 * dot * normX;
          const rvy = p.vy - 2 * dot * normY;
          const spread = (Math.random() - 0.5) * mat.scatter * 2;
          const scattered = rotateVec(rvx, rvy, spread);

          nextParticles.push({
            x: closestHit.x + normX * 1.8,
            y: closestHit.y + normY * 1.8,
            px: closestHit.x,
            py: closestHit.y,
            vx: scattered.x,
            vy: scattered.y,
            energy: refEnergy,
            bounces: p.bounces + 1,
            colorType: p.colorType,
            portalCooldown: p.portalCooldown,
            amplified: p.amplified
          });
        }
      }

      if (mat.transmit > 0.05 && nextParticles.length < MAX_PARTICLES) {
        const transEnergy = p.energy * mat.transmit;
        if (transEnergy >= MIN_ENERGY) {
          const refractionBend = hitObj.material === 'glass' ? 0.07 : 0.0;
          const spread = (Math.random() - 0.5) * mat.scatter * 2 + refractionBend;
          const transmitted = rotateVec(p.vx, p.vy, spread);

          nextParticles.push({
            x: closestHit.x - normX * 2.0,
            y: closestHit.y - normY * 2.0,
            px: closestHit.x,
            py: closestHit.y,
            vx: transmitted.x,
            vy: transmitted.y,
            energy: transEnergy,
            bounces: p.bounces,
            colorType: p.colorType,
            portalCooldown: p.portalCooldown,
            amplified: p.amplified
          });
        }
      }
    }

    for (let s = 0; s < spawned.length; s++) nextParticles.push(spawned[s]);
    if (nextParticles.length > MAX_PARTICLES) {
      nextParticles.splice(0, nextParticles.length - MAX_PARTICLES);
    }
    return nextParticles;
  }

  return {
    MAX_PARTICLES: MAX_PARTICLES,
    createPulse: createPulse,
    updateDynamicWalls: updateDynamicWalls,
    stepParticles: stepParticles
  };
})();
