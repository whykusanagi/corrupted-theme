import { RotatingDiamond, ChromaticAberrationGlitch, RadialBurst } from '../animation-blocks.js';
import { Scene } from './_scene.js';

export class RadialGlitch extends Scene {
  static duration = 6000;

  compose({ nsfw }) {
    const color = nsfw ? '#8b5cf6' : '#d94f90';
    this.layer(RadialBurst, 0, 2000, { particleCount: 24, color });
    this.layer(RotatingDiamond, 500, 5300, { size: 80, color, rotationSpeed: 2400 }, 5800, 650);
    this.layer(ChromaticAberrationGlitch, 1500, 500, {
      text: nsfw ? '⚠' : '✦', fontSize: '76px', splitDistance: 10, color: '#ff0000',
    });
    this.layer(RadialBurst, 2500, 1500, { particleCount: 32, color: '#d94f90' });
    this.layer(ChromaticAberrationGlitch, 3500, 750, {
      text: nsfw ? '✧' : '❖', fontSize: '86px', splitDistance: 15, color,
    });
  }
}
