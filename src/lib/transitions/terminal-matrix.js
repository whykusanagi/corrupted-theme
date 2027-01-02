import { TypingTextReveal, DataStream, CircularDotsIndicator } from '../animation-blocks.js';
import { Scene } from './_scene.js';

export class TerminalMatrix extends Scene {
  static duration = 8500;

  compose({ nsfw, text, customText }) {
    const color = nsfw ? '#8b5cf6' : '#d94f90';
    this.layer(DataStream, 0, 8500, { streamCount: 20, color, speed: 3 });
    this.layer(CircularDotsIndicator, 1000, 2750, { color, size: 10, spacing: 20 }, 3750, 300);
    this.layer(TypingTextReveal, 2000, 1500, {
      text: nsfw ? 'CORRUPTION PROTOCOL INITIATED...' : 'SYSTEM ACCESS...',
      fontSize: '32px', position: 'top', color, useCorruption: true, nsfw,
    }, 8200, 400);
    this.layer(TypingTextReveal, 4000, 2000, {
      text: text || customText || 'ACCESS GRANTED', fontSize: '52px', useCorruption: true, nsfw,
    }, 8500, 330);
  }
}
