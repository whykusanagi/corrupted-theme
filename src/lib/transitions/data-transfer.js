import { LoadingBarMulti, DataTransmission, CircularProgress, TypingTextReveal } from '../animation-blocks.js';
import { Scene } from './_scene.js';

export class DataTransfer extends Scene {
  static duration = 4000;
  static black = true;

  compose({ customText }) {
    const width = Math.max(1, Math.min(500, this.container.clientWidth - 48));
    const loading = { width, height: 24, position: 'center', showPercentage: true, glitchEffect: true };
    if (customText) loading.bars = [
      { label: customText.toUpperCase().substring(0, 20), speed: 1, color: '#d94f90' },
      { label: 'DATA PROCESSING', speed: .9, color: '#8b5cf6' },
      { label: 'VALIDATION', speed: 1.1, color: '#d94f90' },
    ];
    this.layer(LoadingBarMulti, 0, 2100, loading, 2400);
    this.layer(CircularProgress, 0, 2340, {
      radius: 50, color: '#8b5cf6', glitchColor: '#d94f90', position: 'top-right', glitchIntensity: .2,
    }, 2400, 180);
    this.layer(DataTransmission, 2400, 1200, {
      color: '#d94f90', direction: 'horizontal', packetCount: 25, packetSize: 6, showDataRate: true,
    }, 4000);
    this.layer(TypingTextReveal, 3550, 220, {
      text: 'TRANSFER COMPLETE', fontSize: '24px', useCorruption: true,
    }, 4000);
  }
}
