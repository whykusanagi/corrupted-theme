import { GridOverlay, RectangularWipe, CircularDotsIndicator } from '../animation-blocks.js';
import { Scene } from './_scene.js';

export class GridCorruption extends Scene {
  static duration = 6500;

  compose({ nsfw }) {
    const color = '#8b5cf6';
    this.layer(GridOverlay, 0, 6500, { gridSize: 40, color, opacity: .4 }, 6500, 450);
    this.layer(CircularDotsIndicator, 500, 1600, { dotCount: 4, color, size: 14, spacing: 22 }, 2100, 230);
    this.layer(RectangularWipe, 2000, 2180, { barCount: 12, color, direction: 'vertical' });
    this.layer(RectangularWipe, 3000, 1850, {
      barCount: 8, color: nsfw ? '#d94f90' : '#ff0000', direction: 'horizontal', reverse: true,
    });
  }
}
