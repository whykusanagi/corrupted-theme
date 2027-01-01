/**
 * Seekable Canvas 2D effects for transparent overlays and sprite dissolves.
 *
 * @module lib/abyss-effects
 * @composes createFrameClock — pass clock.time to draw
 */

import { seededRandom } from '../core/random-utils.js';

const { PI, sin, cos, exp, floor } = Math;
const TAU = 2 * PI;
const clamp = x => Math.max(0, Math.min(1, x));
const mix = (a, b, t) => a + (b - a) * t;
function ease(a, b, x) {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}

const VIOLET = '#8b5cf6';
const PINK = '#ff00ff';
const GOLD = '#ffd36b';
const WHITE = '#ffffff';

function surface(width, height) {
  const canvas = typeof OffscreenCanvas === 'function'
    ? new OffscreenCanvas(width, height) : document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas.getContext('2d');
}

// Smooth lattice noise. Rotate each octave so the burn doesn't follow the grid.
function turbulence(random) {
  const grid = Float32Array.from({ length: 65536 }, random);
  const value = (x, y) => grid[(x & 255) + ((y & 255) << 8)];
  return (x, y) => {
    let sum = 0;
    for (let weight = .54; weight > .06; weight *= .5) {
      const i = floor(x), j = floor(y);
      const a = ease(0, 1, x - i), b = ease(0, 1, y - j);
      sum += weight * mix(mix(value(i, j), value(i + 1, j), a),
        mix(value(i, j + 1), value(i + 1, j + 1), a), b);
      const next = 1.64 * x - 1.23 * y;
      y = 1.23 * x + 1.64 * y;
      x = next;
    }
    return sum;
  };
}

function glow(ctx, x, y, r, color, strength) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(.36, color + '66');
  g.addColorStop(1, color + '00');
  ctx.save();
  ctx.globalAlpha *= strength;
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

// Stacked strokes scale with the caller's transform, unlike shadowBlur.
function light(ctx, path, width, color) {
  const alpha = ctx.globalAlpha;
  for (const [scale, power] of [[9, .06], [4, .18], [1.7, .86], [.7, 1]]) {
    ctx.globalAlpha = alpha * power;
    ctx.strokeStyle = scale < 1 ? WHITE : color;
    ctx.lineWidth = width * scale;
    ctx.stroke(path);
  }
  ctx.globalAlpha = alpha;
}

function smoke(noise) {
  const ctx = surface(96, 96);
  const pixels = ctx.createImageData(96, 96);
  for (let i = 0; i < 96 * 96; i++) {
    const x = i % 96 / 48 - 1, y = floor(i / 96) / 48 - 1;
    const r = x * x + y * y;
    const f = noise(x * 4, y * 4);
    const opacity = ease(.05, .75, f * 1.44 - .88 * r) * (1 - ease(.38, .99, r));
    pixels.data.set([110 * f, 75 * f, 157 * f, 255 * opacity], i * 4);
  }
  ctx.putImageData(pixels, 0, 0);
  return ctx.canvas;
}

// Snapshot once. The same per-pixel time drives the luminous edge, erasure
// and particle births. Sampling only occupied pixels keeps cutouts hollow.
function burnMap(source, noise, random) {
  const w = source.naturalWidth ?? source.width, h = source.naturalHeight ?? source.height;
  if (!(w > 0 && h > 0)) throw new RangeError('Expected a decoded image or non-empty canvas');
  const scale = Math.min(1, 768 / Math.max(w, h));
  const width = Math.max(1, Math.round(w * scale)), height = Math.max(1, Math.round(h * scale));
  const ctx = surface(width, height);
  ctx.drawImage(source, 0, 0, width, height);
  const frame = ctx.getImageData(0, 0, width, height);
  const original = frame.data.slice();
  const times = new Float32Array(width * height);
  const occupied = [];
  const unit = 1000 / Math.max(width, height);
  for (let i = 0; i < times.length; i++) {
    if (!original[4 * i + 3]) continue;
    const x = i % width, y = floor(i / width);
    const warp = .23 * (noise(x * unit / 50, y * unit / 50) - .5) + .032 * (random() - .5);
    times[i] = .105 + .485 * clamp(.1 + .8 * (1 - y / height) + warp);
    occupied.push(i);
  }
  return {
    point() {
      if (!occupied.length) return null;
      const i = occupied[floor(random() * occupied.length)];
      return { x: (i % width + .5 - width / 2) * unit,
        y: (floor(i / width) + .5 - height / 2) * unit, birth: times[i] };
    },
    paint(ctxOut, t) {
      if (t >= .59) return;
      const data = frame.data;
      data.set(original);
      for (const i of occupied) {
        const d = times[i] - t;
        const k = i * 4;
        if (d <= 0) data[k + 3] = 0;
        else if (d < .075) {
          const heat = exp(-d * 43);
          data[k] += 640 * heat;
          data[k + 1] += 1100 * heat * heat;
          data[k + 2] += 450 * heat;
        }
      }
      ctx.putImageData(frame, 0, 0);
      ctxOut.drawImage(ctx.canvas, -width * unit / 2, -height * unit / 2, width * unit, height * unit);
    },
  };
}

function vaporize(random, source) {
  const noise = turbulence(random);
  const body = source && burnMap(source, noise, random);
  const puff = smoke(noise);
  const crosses = [VIOLET, GOLD, PINK].map(color => {
    const ctx = surface(96, 144);
    glow(ctx, 48, 92, 47, color, .42);
    light(ctx, new Path2D('M48 9V135M14 97H82'), 4.5, color);
    return ctx.canvas;
  });
  const particles = [];
  for (let i = 0; i < 1240; i++) {
    const birth = .1 + random() * .41;
    const origin = body ? body.point() : {
      x: cos(i * 2.4) * (60 + random() * 245), y: 440 - (birth - .1) * 1710 + 110 * sin(i), birth,
    };
    if (!origin) break;
    particles.push({ ...origin, life: .59 + .37 * random(), lift: 920 + 1530 * random(),
      drift: 80 + 550 * random(), size: random(), tint: i % 3 ? 0 : 1, phase: i * 2.4 });
  }
  return (ctx, t) => {
    const alpha = ctx.globalAlpha;
    // Smoke behind the sprite, crosses in front of the embers.
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      const u = (t - p.birth) / p.life;
      if (u <= 0 || u >= 1) continue;
      const x = p.x + cos(p.phase + u) * p.drift * u;
      const y = p.y - u * p.lift;
      const fade = alpha * ease(0, .09, u) * (1 - ease(.36, 1, u));
      if (i >= 208) {
        ctx.globalAlpha = fade * .92;
        ctx.fillStyle = u < .24 ? WHITE : p.tint ? GOLD : VIOLET;
        const w = 2 + 6 * p.size;
        ctx.fillRect(x, y, w, w * (1.32 + u));
      } else if (i >= 142) {
        ctx.globalAlpha = fade * .26;
        const w = 180 + 350 * u;
        ctx.drawImage(puff, x - w / 2, y - w / 2, w, w);
      } else {
        const h = (65 + 86 * p.size) * (1 - .42 * u);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(.23 * sin(i + u * 5));
        ctx.globalAlpha = fade * (.82 + .18 * sin(i - t * 8));
        ctx.drawImage(crosses[u < .16 ? 2 : p.tint], -h / 3, -h / 2, h * 2 / 3, h);
        ctx.restore();
      }
    }
    ctx.globalAlpha = alpha;
    body?.paint(ctx, t);
  };
}

// Small highlights sit on a broader, dimmer bloom. All radii are local
// units so the same textures can be used on rotated or foreshortened layers.
function flare(ctx, x, y, size, color, power) {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha *= power;
  glow(ctx, 0, 0, size, color, .48);
  ctx.scale(1, .06);
  glow(ctx, 0, 0, size, color, .74);
  glow(ctx, 0, 0, size * .54, WHITE, 1);
  ctx.scale(.045, 8);
  glow(ctx, 0, 0, size, WHITE, .91);
  ctx.restore();
}

// Thin, warm engraving with a violet penumbra. A radial texture breaks up
// the light around the rim without moving the inscription underneath it.
function sigil(random) {
  const rings = new Path2D(), rose = new Path2D();
  for (const r of [455, 449, 433, 364, 358, 265, 257, 187, 179]) {
    rings.moveTo(r, 0);
    rings.arc(0, 0, r, 0, TAU);
  }
  for (let i = 0; i < 12; i++) {
    const a = TAU * i / 12;
    const point = (x, y) => [cos(a) * x - sin(a) * y, sin(a) * x + cos(a) * y];
    rose.moveTo(...point(121, 0));
    rose.bezierCurveTo(...point(171, -68), ...point(207, -38), ...point(250, 0));
    rose.bezierCurveTo(...point(207, 38), ...point(171, 68), ...point(121, 0));
    rose.moveTo(...point(206, 0));
    rose.lineTo(...point(227, -7));
    rose.lineTo(...point(246, 0));
    rose.lineTo(...point(227, 7));
    rose.closePath();
  }
  const bands = [[40, 399, -.39], [27, 314, .61], [192, 442, .24]].map(([count, r, speed]) => {
    const path = new Path2D();
    for (let i = 0; i < count; i++) {
      const a = TAU * i / count;
      const point = (x, y) => [cos(a) * (r + y) - sin(a) * x, sin(a) * (r + y) + cos(a) * x];
      if (count === 192) {
        path.moveTo(...point(0, -7));
        path.lineTo(...point(0, i % 8 ? 6 : 23));
        continue;
      }
      const sign = random() < .5 ? -1 : 1;
      path.moveTo(...point(0, -21));
      path.lineTo(...point(0, 21));
      for (const side of [-1, 1]) {
        const y = random() * 24 - 12;
        path.moveTo(...point(0, y));
        path.lineTo(...point(side * 15, y - sign * side * 13));
        if (random() > .5) path.lineTo(...point(side * 15, y + sign * side * 4));
        else path.lineTo(...point(0, y - sign * side * 15));
      }
    }
    return { path, speed };
  });
  const halo = surface(1024, 1024);
  const shade = halo.createRadialGradient(512, 512, 0, 512, 512, 512);
  for (const [r, c] of [[0, VIOLET+'40'], [.48, VIOLET+'08'], [.69, PINK+'17'],
    [.8, VIOLET+'54'], [.88, GOLD+'29'], [.92, VIOLET+'46'], [1, VIOLET+'00']]) {
    shade.addColorStop(r, c);
  }
  halo.fillStyle = shade;
  halo.fillRect(0, 0, 1024, 1024);
  halo.translate(512, 512);
  const dust = new Path2D();
  for (let i = 0; i < 3800; i++) {
    const a = random() * TAU, r = 460 - random() ** 2 * 114;
    const len = (random() ** 5 * 41 + 1) * (.62 + .38 * sin(12 * a));
    dust.moveTo(r * cos(a), r * sin(a));
    dust.lineTo((r + len) * cos(a), (r + len) * sin(a));
  }
  halo.strokeStyle = GOLD + '42';
  halo.stroke(dust);
  const cross = new Path2D('M0 -145L6 -112 3 41 65 37 82 46 65 55 3 51 7 104 0 128 -7 104 -3 51 -65 55 -82 46 -65 37 -3 41 -6 -112Z');
  return (ctx, t) => {
    const open = ease(0, .38, t) * (1 - ease(2.05, 2.4, t));
    if (!open) return;
    ctx.globalAlpha *= open;
    ctx.scale(.7 + .3 * open, .7 + .3 * open);
    ctx.save();
    ctx.rotate(-t * .16);
    ctx.drawImage(halo.canvas, -500, -500, 1000, 1000);
    ctx.restore();
    light(ctx, rings, 1.48, GOLD);
    light(ctx, cross, 2, GOLD);
    glow(ctx, 0, 46, 54, PINK, .72);
    flare(ctx, 0, 46, 112, GOLD, .92);
    for (const { path, speed } of bands) {
      ctx.save();
      ctx.rotate(t * speed);
      light(ctx, path, speed === .24 ? 1 : 2.25, speed < 0 ? GOLD : VIOLET);
      ctx.restore();
    }
    ctx.rotate(-t * .31);
    light(ctx, rose, 1.52, VIOLET);
    for (let i = 0; i < 12; i++) {
      ctx.rotate(TAU / 12);
      flare(ctx, 449, 0, 72, GOLD, .55 + .44 * sin(t * 3 + i * 2));
    }
  };
}

// Bake radial turbulence once. Two moving layers disturb the corona while
// the dark disk stays still. The radial coordinates meet across the seam.
function corona(random) {
  const noise = turbulence(random);
  const ctx = surface(640, 640);
  const frame = ctx.createImageData(640, 640);
  for (let i = 0; i < 640 * 640; i++) {
    const x = i % 640 / 320 - 1, y = floor(i / 640) / 320 - 1;
    const r = Math.hypot(x, y), d = r - .53;
    if (r < .49 || r >= 1) continue;
    const plume = noise(x / r * 11 - r * 3, y / r * 11);
    const warp = plume * 5 - r * 4;
    const fire = noise(x / r * 27 + warp, y / r * 27 + warp);
    const ring = exp(-(((d + .026 * (fire - .5)) * 48) ** 2));
    const stream = exp(-((Math.max(0, d) * mix(13, 3, plume)) ** 2)) * ease(.25, .74, fire);
    const power = (ring + 1.8 * stream + .24 * exp(-25 * d * d)) *
      ease(-.019, 0, d) * (1 - ease(.8, 1, r));
    frame.data.set([255, 80 * stream + 220 * ring, 90 + 150 * ring, 255 * power], 4 * i);
  }
  ctx.putImageData(frame, 0, 0);
  return ctx.canvas;
}

function eclipse(random) {
  const sun = corona(random);
  const raven = new Path2D('M128 153L115 173 117 156Q95 125 76 125L57 145 61 127 38 135 45 120 24 117 36 108 13 95Q52 91 76 100L116 130Q120 106 127 112L145 120 136 125 141 131 182 99Q216 90 245 96L220 108 233 118 211 120 220 134 196 126 199 144 181 125Q160 126 139 156 142 172Z');
  const flock = Array.from({ length: 104 }, (_, i) => ({
    sign: i % 2 ? -1 : 1, birth: .24 + random() * .81,
    phase: 2.4 * i, radius: 28 + random() * 142, size: 42 + random() * 65,
  }));
  return (ctx, t) => {
    const open = ease(0, .45, t) * (1 - ease(1.15, 1.78, t));
    if (open) {
      ctx.save();
      ctx.scale(open, open);
      glow(ctx, 0, 0, 610, PINK, .48);
      const disk = new Path2D();
      disk.arc(0, 0, 265, 0, TAU);
      ctx.fillStyle = '#0a0514';
      ctx.fill(disk);
      ctx.rotate(t * .52);
      ctx.drawImage(sun, -500, -500, 1000, 1000);
      ctx.globalAlpha *= .52;
      ctx.rotate(-t * 1.38);
      ctx.drawImage(sun, -500, -500, 1000, 1000);
      ctx.restore();
    }
    // Backlight both flights so the silhouettes survive on dark footage.
    for (const sign of [-1, 1]) {
      ctx.save();
      ctx.scale(1, .65);
      const intensity = ease(.3, .82, t) * (1 - ease(1.28, 2.05, t));
      glow(ctx, sign * (280 + t * 170), -32, 340, '#d94f90', .56 * intensity);
      ctx.restore();
    }
    for (const p of flock) {
      const u = (t - p.birth) / 1.15;
      if (u <= 0 || u >= 1) continue;
      const a = p.phase + 5 * u, spread = p.radius * (.25 + u);
      const x = p.sign * (178 + u * 590) + cos(a) * spread;
      const y = sin(a) * spread - 144 * sin(PI * u) + 230 * u;
      const w = p.size * (.53 + .74 * u);
      ctx.save();
      ctx.globalAlpha *= ease(0, .14, u) * (1 - ease(.67, 1, u));
      ctx.translate(x, y);
      ctx.rotate(.45 * sin(p.phase + t * 4) + .33 * p.sign);
      ctx.scale(w / 256, w / 256 * (.77 + .63 * sin(t * 19 + p.phase)));
      ctx.translate(-128, -128);
      ctx.strokeStyle = '#d94f90';
      ctx.lineWidth = 7;
      ctx.stroke(raven);
      ctx.fillStyle = '#0a0514';
      ctx.fill(raven);
      ctx.restore();
    }
  };
}

function sparks(random, count) {
  const dust = Array.from({ length: count }, (_, i) => ({
    vx: (120 + random() * 490) * cos(i), vy: -170 - 620 * random(),
    life: .27 + .31 * random(), length: .009 + .031 * random(), delay: random() * .065,
  }));
  return (ctx, age) => {
    if (age <= 0 || age >= .58) return;
    const alpha = ctx.globalAlpha;
    for (const [i, p] of dust.entries()) {
      const t = (age - p.delay) * 1.13;
      if (t <= 0 || t >= p.life) continue;
      const y = p.vy * t + 1200 * t * t;
      if (y > 0) continue;
      const path = new Path2D();
      path.moveTo(p.vx * t, y);
      path.lineTo(p.vx * (t + p.length), y + (p.vy + 2400 * t) * p.length);
      ctx.strokeStyle = i % 3 ? GOLD : WHITE;
      ctx.lineWidth = .65 + p.length * 30;
      ctx.globalAlpha = alpha * (1 - t / p.life);
      ctx.stroke(path);
    }
    ctx.globalAlpha = alpha;
  };
}

// Distance to the tapered stem and arms, displaced by two noise fields.
// Negative distance carries cool ink. The narrow boundary burns gold and
// the turbulence outside stretches upward into fine, translucent wisps.
function inkStake(noise, offset) {
  const ctx = surface(360, 720);
  const frame = ctx.createImageData(360, 720);
  for (let i = 0; i < 360 * 720; i++) {
    const x = i % 360 - 180, y = 690 - floor(i / 360);
    const u = Math.abs(x);
    const stem = Math.max(u - 13 - .011 * y, u - .39 * y, u - .48 * (570 - y));
    const arm = Math.max(Math.abs(y - 165) - 14, u - 128 + Math.abs(y - 165) * .65);
    const distance = Math.min(stem, arm);
    if (distance > 125) continue;
    const f = noise(x / 39 + offset, y / 54);
    const warp = noise(x / 18 + f * 3, y / 62 + offset);
    const d = distance + (warp - .5) * 14 + (f - .5) * 7;
    const rim = exp(-Math.abs(d) * .42);
    const ember = exp(-Math.abs(d) * .069) * ease(.18, .8, f);
    const vapor = ease(.42, .76, warp) * exp(-Math.abs(d) * .033);
    const heat = rim * 1.35 + ember * .74;
    const grain = 26 * f + 12 * warp;
    const alpha = d < 0 ? .96 : clamp(heat + vapor + .24 * exp(-d / 27));
    frame.data.set([grain + 410 * heat + 92 * vapor, grain * .5 + 213 * heat ** 2,
      grain * 1.6 + 121 * heat + 152 * vapor, 255 * alpha], 4 * i);
  }
  ctx.putImageData(frame, 0, 0);
  return ctx.canvas;
}

function crossfall(random) {
  const noise = turbulence(random), puff = smoke(noise);
  const stakes = [[45, 445, .011], [349, 250, -.114], [-366, 246, .11], [-171, 430, -.034]];
  const strikes = stakes.map(() => sparks(random, 96));
  const ink = [inkStake(noise, 0), inkStake(noise, 13)];
  const floorSeal = sigil(random);
  return (ctx, t) => {
    ctx.globalAlpha *= 1 - ease(1.14, 1.6, t);
    ctx.save();
    ctx.translate(0, 345);
    ctx.scale(1.16, .31);
    floorSeal(ctx, t * 1.5);
    ctx.restore();
    for (const j of [2, 1, 3, 0]) {
      const [x, y, tilt] = stakes[j];
      const dt = t - .55 - .041 * j;
      if (dt < -.55) continue;
      ctx.save();
      ctx.globalAlpha *= ease(-.55, -.18, dt);
      ctx.translate(x, y);
      ctx.save();
      ctx.translate(0, -960 * (1 - ease(-.55, 0, dt)) + 12 * ease(.02, .35, dt));
      ctx.rotate(tilt);
      const scale = y > 400 ? 1.37 : 1.07;
      ctx.scale(scale, scale);
      for (let i = 0; i < 56; i++) {
        const a = j * 56 + i * 2.4;
        const u = (i * .754877 + t * .72) % 1;
        const dx = cos(a + u * 3) * (24 + u * 53);
        const dy = -68 - u * 620;
        ctx.save();
        ctx.globalAlpha *= sin(PI * u) * .19;
        ctx.drawImage(puff, dx - 65, dy - 120, 130, 240);
        ctx.restore();
      }
      if (j >= 2) ctx.scale(-1, 1);
      ctx.drawImage(ink[j % 2], -180, -690, 360, 720);
      flare(ctx, 0, -165, 84, GOLD, .54 + .26 * sin(t * 6 + j));
      ctx.restore();
      strikes[j](ctx, dt);
      flare(ctx, 0, 0, 220, GOLD, exp(-Math.abs(dt) * 6));
      ctx.restore();
    }
  };
}

// Recursive midpoint displacement gives a continuous backbone with finer
// kinks at each octave. Branch roots are actual samples on the backbone.
function discharge(ctx, head, random) {
  const points = new Float32Array(129);
  for (let step = 64; step >= 1; step /= 2) {
    for (let i = step; i < 128; i += step * 2) {
      points[i] = (points[i - step] + points[i + step]) * .5 +
        (random() - .5) * 133 * (step / 64) ** .72;
    }
  }
  const arc = new Path2D(), forks = new Path2D();
  arc.moveTo(0, 0);
  for (let i = 1; i <= 128; i++) {
    const x = head * i / 128, y = points[i];
    arc.lineTo(x, y);
    if (i % 15 !== 7 || i > 110) continue;
    forks.moveTo(x, y);
    let dy = y, dx = x;
    for (let j = 0; j < 17; j++) {
      dx += random() * head * .013;
      dy += (random() - .5) * 14 + (i % 2 ? 3 : -3);
      forks.lineTo(dx, dy);
    }
  }
  light(ctx, forks, .95, VIOLET);
  light(ctx, arc, 2, VIOLET);
}

// Precompute the Gaussian falloff instead of clipping a gradient to a
// polygon. A smooth head and tail keep the halo clear of hard edges.
function beamSheath() {
  const ctx = surface(512, 128);
  const frame = ctx.createImageData(512, 128);
  for (let x = 0; x < 512; x++) {
    const width = .16 + .84 * ease(0, 64, x) * (1 - ease(365, 512, x));
    for (let y = 0; y < 128; y++) {
      const d = (y - 63.5) / width;
      const heat = exp(-d * d / 61);
      const opacity = 222 * exp(-d * d / 695);
      frame.data.set([255, 174 * heat, 217 + 38 * heat, opacity], (x + 512 * y) * 4);
    }
  }
  ctx.putImageData(frame, 0, 0);
  return ctx.canvas;
}

// Sample a Gaussian ribbon across its width. Move both the coarse envelope
// and fine filaments along the beam, narrowing them to a single hot point.
function lance(random) {
  const sheath = beamSheath();
  const key = floor(random() * 65536);
  const strike = sparks(random, 190);
  const noise = turbulence(random);
  const motes = Array.from({ length: 225 }, () => random());
  return (ctx, t) => {
    const power = ease(0, .24, t) * (1 - ease(.6, .86, t));
    const head = 1000 * ease(.18, .56, t);
    ctx.translate(-500, 0);
    if (power) {
      ctx.save();
      ctx.globalAlpha *= power;
      const alpha = ctx.globalAlpha;
      flare(ctx, 0, 0, 214, PINK, 1 - head * .0007);
      if (head > 0) {
        const core = new Path2D();
        core.moveTo(0, 0);
        core.lineTo(head, 0);
        const ribbons = Array.from({ length: 16 }, () => new Path2D());
        for (let i = 0; i <= 120; i++) {
          const u = i / 120, x = head * u;
          const pulse = exp(-16 * sin(u * 3 * PI - t * 18) ** 2);
          const ripple = noise(x / 67 - t * 12, t * 4);
          const width = (1 - u ** 6) * (9 + 34 * ripple + pulse * 23);
          for (const [j, path] of ribbons.entries()) {
            const y = width * (noise(x / 133 - t * 6, j * 5 + t) - .5) * 2;
            if (i) path.lineTo(x, y);
            else path.moveTo(x, y);
          }
        }
        for (const [i, path] of ribbons.entries()) {
          ctx.globalAlpha = alpha * (i < 6 ? .07 : .64);
          if (i < 6) {
            ctx.strokeStyle = PINK;
            ctx.lineWidth = 12 + i * 6;
            ctx.stroke(path);
          } else light(ctx, path, .8 + i * .065, i % 2 ? PINK : VIOLET);
        }
        ctx.globalAlpha = alpha;
        ctx.drawImage(sheath, 0, -92, head, 184);
        light(ctx, core, 7, PINK);
        for (let j = 0; j < 3; j++) {
          const u = (t * 6 / PI + j / 3) % 1;
          flare(ctx, head * u, 0, 108, WHITE, sin(PI * u) * .68);
        }
        if (head > 170) discharge(ctx, head, seededRandom(key + floor(t * 30)));
        flare(ctx, head, 0, 167, PINK, 1);
        glow(ctx, head, 0, 29, WHITE, 1);
      }
      for (const [i, start] of motes.entries()) {
        const u = (start + t * 2.8) % 1;
        const a = i * 2.4, r = 166 * (1 - u) ** 2;
        const x = head * u + r * cos(a), y = sin(a) * r;
        const trail = new Path2D();
        trail.moveTo(x, y);
        trail.lineTo(x - head * .018 + cos(a) * r * .12, y * 1.12);
        ctx.strokeStyle = i % 3 ? WHITE : GOLD;
        ctx.globalAlpha = alpha * sin(PI * u) ** 2;
        ctx.lineWidth = .45 + start * .65;
        ctx.stroke(trail);
      }
      ctx.restore();
    }
    ctx.translate(1000, 0);
    ctx.rotate(-PI / 2);
    strike(ctx, t - .56);
  };
}

// Bake fine detail at rest. Each sprite has a second lighting pass for
// turn-dependent glints, independent of the underlying surface opacity.
function fragment(kind, random) {
  const ctx = surface(256, 256), specular = surface(256, 256);
  const gradient = (colors, x = 208, y = 155) => {
    const g = ctx.createLinearGradient(44, 74, x, y);
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    return g;
  };
  if (kind === 'feathers') {
    const quill = new Path2D('M56 241Q98 125 200 14');
    ctx.lineWidth = 3;
    ctx.strokeStyle = GOLD;
    ctx.stroke(quill);
    // Follow the tangent of the curved shaft. Leave small splits between
    // groups of barbs and let the vanes narrow independently toward the tip.
    for (const sign of [-1, 1]) {
      ctx.strokeStyle = gradient(sign < 0 ? [VIOLET, GOLD, WHITE] : [WHITE, GOLD, '#d94f90']);
      for (let i = 0; i < 175; i++) {
        const u = .095 + i / 196;
        const x = 56 + 84 * u + 60 * u * u, y = 241 - 232 * u + 5 * u * u;
        const w = (sign < 0 ? 42 : 52) * sin(PI * u) ** .67;
        const split = (i + sign * 4) % 37;
        const length = w * (.89 + random() * .19) * (.53 + .47 * ease(0, 7, split));
        const path = new Path2D();
        path.moveTo(x, y);
        path.quadraticCurveTo(x + sign * length * .84, y + sign * length * .58,
          x + length * (.58 + sign * .81), y + length * (-1.12 + sign * .52));
        ctx.globalAlpha = .55 + random() * .45;
        ctx.lineWidth = 2.7;
        ctx.stroke(path);
        if (i % 4 === 0) {
          specular.strokeStyle = WHITE;
          specular.stroke(path);
        }
      }
    }
    light(specular, quill, 2.2, GOLD);
  } else if (kind === 'petals') {
    const shape = new Path2D('M86 229C84 188 4 121 54 54Q80 18 114 28L124 51Q161 2 195 55C241 126 154 206 86 229Z');
    ctx.fillStyle = gradient(['#3a1828', '#d94f90', '#ff82d9', '#d94f90', '#8b1a59', VIOLET], 192, 205);
    ctx.fill(shape);
    ctx.save();
    ctx.clip(shape);
    for (let i = 0; i < 62; i++) {
      const x = random() * 260;
      const vein = new Path2D();
      vein.moveTo(86, 229);
      vein.quadraticCurveTo(143, 167, x, 16);
      ctx.strokeStyle = i % 3 ? WHITE + '2a' : VIOLET + '52';
      ctx.lineWidth = random() * 1.8;
      ctx.stroke(vein);
    }
    ctx.restore();
    const fold = new Path2D('M86 229Q185 139 124 51Q161 2 195 55C241 126 154 206 86 229Z');
    ctx.fillStyle = gradient([WHITE, PINK+'24', '#8b1a59', '#d94f90', WHITE], 211, 122);
    ctx.fill(fold);
    light(specular, fold, 3, '#ff82d9');
    light(specular, shape, 4, '#ff82d9');
  } else {
    // Separate internal facets keep the background visible through the glass.
    const tip = 124 + random() * 92;
    const edge = new Path2D('M56 232L95 95 ' + tip + ' 14 153 152 107 193Z');
    ctx.fillStyle = gradient([VIOLET+'25', WHITE+'99', VIOLET+'54', WHITE+'44']);
    ctx.fill(edge);
    ctx.strokeStyle = '#b08aff';
    ctx.lineWidth = 3;
    ctx.stroke(edge);
    const facet = new Path2D('M56 232L' + tip + ' 14 153 152Z');
    ctx.fillStyle = gradient([WHITE+'38', VIOLET+'99', '#7ef0ff59', WHITE]);
    ctx.fill(facet);
    ctx.save();
    ctx.clip(edge);
    const streak = ctx.createLinearGradient(63, 110, 182, 168);
    for (const [u, level] of [[0, '00'], [.25, '33'], [.29, '98'], [.32, '00'], [.6, '0a'], [.8, 'cc'], [.88, '00']]) {
      streak.addColorStop(u, WHITE + level);
    }
    ctx.fillStyle = streak;
    ctx.fillRect(0, 0, 256, 256);
    ctx.restore();
    specular.fillStyle = WHITE+'89';
    specular.fill(facet);
    light(specular, edge, 4, VIOLET);
    light(specular, facet, 2, WHITE);
  }
  return [ctx.canvas, specular.canvas];
}

function scatter(kind, color) {
  return random => {
    const sprites = Array.from({ length: 4 }, () => fragment(kind, random));
    const dust = surface(48, 48);
    glow(dust, 24, 24, 24, color, .84);
    glow(dust, 24, 24, 8, WHITE, 1);
    const glass = kind === 'shards', feather = kind === 'feathers';
    const flakes = Array.from({ length: 85 }, (_, i) => ({
      birth: random() * .88, depth: random(), phase: i * 2.4,
      radius: 120 + random() * 410, rise: 530 + random() * 620,
      spin: (random() < .5 ? -1 : 1) * (1.4 + random() * 3),
      sprite: sprites[i % sprites.length],
    })).sort((a, b) => a.depth - b.depth);
    const motes = Array.from({ length: 460 }, () => ({
      birth: random(), speed: .26 + .32 * random(), angle: TAU * random(),
      width: 4 + 11 * random() ** 3, radius: 180 + random() * 340,
    }));
    return (ctx, t) => {
      ctx.save();
      const alpha = ctx.globalAlpha * sin(PI * t / 2.38);
      for (const mote of motes) {
        const u = (mote.birth + t * mote.speed) % 1;
        const x = cos(mote.angle + u * .65) * mote.radius;
        ctx.globalAlpha = alpha * sin(PI * u) * .7;
        ctx.drawImage(dust.canvas, x, 515 - u * 1070, mote.width, mote.width);
      }
      ctx.restore();
      for (const p of flakes) {
        const u = (t - p.birth) / 1.5;
        if (u <= 0 || u >= 1) continue;
        const wave = sin(9 * u + p.phase);
        const turn = p.phase + u * p.spin * (glass ? 3 : feather ? .62 : 1.6);
        const depth = .28 + .72 * p.depth;
        const size = (feather ? 179 : 148) * depth ** 1.55 * (1 - .24 * u);
        const tilt = Math.abs(cos(turn + .43 * sin(p.phase)));
        const glint = glass ? (1 - tilt) ** 2 : (.5 + .5 * sin(turn)) ** 4;
        const lift = glass ? 1.46 * u - .53 * u * u : u + .035 * wave;
        const drift = glass ? 0 : (feather ? 68 : 37) * wave;
        const x = cos(p.phase + (glass ? 0 : u * .8)) * p.radius * (glass ? .42 + u : 1) + drift;
        const y = 425 - p.rise * lift + sin(p.phase) * 79;
        ctx.save();
        ctx.globalAlpha *= sin(PI * u) * (.36 + .64 * depth);
        ctx.translate(x, y);
        if (glint > .05) flare(ctx, 0, 0, size * .9, color, glint * depth);
        ctx.rotate(feather ? p.phase + .68 * wave : p.phase * .72 + turn * .64);
        ctx.scale((.26 + .74 * tilt) * (p.spin < 0 ? -1 : 1), 1);
        ctx.drawImage(p.sprite[0], -size / 2, -size / 2, size, size);
        ctx.globalAlpha *= .15 + .85 * glint;
        ctx.drawImage(p.sprite[1], -size / 2, -size / 2, size, size);
        ctx.restore();
      }
    };
  };
}

const recipes = new Map([
  ['vaporize', [1550, vaporize]],
  ['sigil', [2400, sigil]],
  ['eclipse', [2200, eclipse]],
  ['crossfall', [1600, crossfall]],
  ['lance', [1140, lance]],
  ['feathers', [2380, scatter('feathers', GOLD)]],
  ['petals', [2380, scatter('petals', PINK)]],
  ['shards', [2380, scatter('shards', VIOLET)]],
]);

export const ABYSS_EFFECTS = Object.freeze([...recipes.keys()]);

/**
 * Prepare a one-shot effect. Draw at any elapsed millisecond or clock.time.
 * Place it with the context transform. The effect never clears the canvas.
 * @param {string} name - vaporize, sigil, eclipse, crossfall, lance, feathers, petals or shards
 * @param {object} [options={}]
 * @param {number} [options.seed=0] - Repeatable particle layout
 * @param {number} [options.size=256] - Nominal span in user units, or longest source edge
 * @param {HTMLImageElement|HTMLCanvasElement|OffscreenCanvas|ImageBitmap} [options.source] - Origin-clean sprite for vaporize
 * @returns {{duration:number, draw:(ctx:CanvasRenderingContext2D, elapsedMs:number)=>void}} Duration in milliseconds and a centered renderer.
 */
export function createAbyssEffect(name, options = {}) {
  if (!recipes.has(name)) throw new RangeError('Unknown abyss effect: ' + name);
  const { size = 256, seed = 0, source } = options;
  if (!Number.isFinite(size) || size <= 0) throw new RangeError('Expected a positive size');
  if (source && name !== 'vaporize') throw new TypeError('Only vaporize accepts a source');
  const [duration, prepare] = recipes.get(name);
  const paint = prepare(seededRandom(seed), source);
  return {
    duration,
    draw(ctx, elapsedMs) {
      if (!Number.isFinite(elapsedMs) || elapsedMs < 0 || elapsedMs >= duration) return;
      ctx.save();
      try {
        ctx.scale(size / 1000, size / 1000);
        ctx.lineJoin = ctx.lineCap = 'round';
        ctx.setLineDash([]);
        paint(ctx, elapsedMs / 1000);
      } finally {
        ctx.restore();
      }
    },
  };
}
