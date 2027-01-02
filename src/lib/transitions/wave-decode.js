import { WaveformOscilloscope, TypingTextReveal, CircularDotsIndicator } from '../animation-blocks.js';
import { Scene } from './_scene.js';

export class WaveDecode extends Scene {
  static duration = 7500;

  compose({ nsfw, text, customText }) {
    const color = nsfw ? '#8b5cf6' : '#d94f90';
    this.layer(CircularDotsIndicator, 0, 1160, { color, size: 12, spacing: 21 }, 1160, 240);
    this.layer(WaveformOscilloscope, 900, 2460, {
      height: 150, amplitude: 40, frequency: .24, speed: .085, color,
    }, 3360, 480);
    this.layer(TypingTextReveal, 3320, 2000, {
      text: text || customText || 'AUDIO TRANSMISSION', fontSize: '42px', useCorruption: true, nsfw,
    }, 7500, 270);
  }
}
