import { ChromaticAberrationGlitch, RectangularWipe, TypingTextReveal } from '../animation-blocks.js';
import { Scene } from './_scene.js';

export class GlitchCascade extends Scene {
  static duration = 6000;

  compose({ nsfw, text, customText, eventName }) {
    this.layer(ChromaticAberrationGlitch, 0, 1100, {
      text: nsfw ? 'CORRUPTION' : eventName || 'EVENT', fontSize: '72px', splitDistance: 8, color: '#d94f90',
    });
    this.layer(RectangularWipe, 1000, 1500, { barCount: 8, color: '#d94f90' });
    this.layer(TypingTextReveal, 2500, 1500, {
      text: text || customText || 'SYSTEM CORRUPTION DETECTED', fontSize: '48px', useCorruption: true, nsfw,
    }, 6000, 240);
  }
}
