import { GlitchPulse, ShatterGrid, TitleDecoder } from '../animation-blocks.js';
import { Scene } from './_scene.js';

export class CombatShatter extends Scene {
  static duration = 2500;
  static scanlines = true;

  compose({ customText, terminalMix = .65 }) {
    const color = '#d94f90';
    this.layer(GlitchPulse, 0, 500, { intensity: .55, color });
    this.layer(ShatterGrid, 420, 1370, { gridSize: 12, color, intensity: 1.25, terminalMix });
    if (customText) this.layer(TitleDecoder, 1750, 460, { finalText: customText, color, fontSize: '48px' }, 2500);
  }
}
