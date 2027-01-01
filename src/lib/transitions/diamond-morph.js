import { RotatingDiamond, GridOverlay, ChromaticAberrationGlitch } from '../animation-blocks.js';
import { Scene } from './_scene.js';

export class DiamondMorph extends Scene {
  static duration = 7000;

  compose({ nsfw }) {
    const color = nsfw ? '#8b5cf6' : '#d94f90';
    this.layer(GridOverlay, 0, 7000, { gridSize: 50, color, opacity: .3, style: 'diagonal' }, 7000, 470);
    this.layer(RotatingDiamond, 500, 6100, { size: 112, color, rotationSpeed: 4000 }, 6600, 600);
    this.layer(ChromaticAberrationGlitch, 3500, 1000, {
      text: nsfw ? '✧' : '◈', fontSize: '96px', splitDistance: 12, color,
    });
  }
}
