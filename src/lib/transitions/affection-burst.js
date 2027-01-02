import { HeartPulse, WaveRipple, TitleDecoder } from '../animation-blocks.js';
import { Scene } from './_scene.js';

export class AffectionBurst extends Scene {
  static duration = 3500;
  static scanlines = true;

  compose({ customText }) {
    const color = '#d94f90';
    this.layer(HeartPulse, 0, 1400, { size: 120, pulses: 2, particles: 16, color },
      customText ? 2690 : 3500, 390);
    this.layer(WaveRipple, 0, 1400, { waves: 3, maxRadius: 400, color });
    this.layer(WaveRipple, 1400, 1400, { waves: 4, maxRadius: 500, color });
    if (customText) this.layer(TitleDecoder, 2700, 480, { finalText: customText, fontSize: '36px', color }, 3500);
  }
}
