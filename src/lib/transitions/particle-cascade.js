import { ParticleGrid, SpiralVortex, TitleDecoder, ProgressBar } from '../animation-blocks.js';
import { Scene } from './_scene.js';

export class ParticleCascade extends Scene {
  static duration = 3500;
  static scanlines = true;

  compose({ customText, nsfw }) {
    const color = nsfw ? '#8b5cf6' : '#d94f90';
    this.layer(ParticleGrid, 0, 1400, { rows: 8, cols: 14, color, particleSize: 6 },
      customText ? 2390 : 3500, 450);
    this.layer(SpiralVortex, 1400, 1050, { particles: 40, color: nsfw ? '#d94f90' : '#8b5cf6' });
    if (customText) this.layer(TitleDecoder, 2450, 690, { finalText: customText, color, fontSize: '42px' }, 3500);
    this.layer(ProgressBar, 2450, 1000, { color, height: 3, position: 'bottom', glitch: true }, 3500);
  }
}
