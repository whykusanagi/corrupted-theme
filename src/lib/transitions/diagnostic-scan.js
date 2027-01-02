import { ASCIIBorder, DataStream, SystemDiagnostic, HexagonGrid, CorruptionWave } from '../animation-blocks.js';
import { Scene } from './_scene.js';

export class DiagnosticScan extends Scene {
  static duration = 4500;
  static black = true;

  compose({ customText, nsfw }) {
    this.layer(ASCIIBorder, 0, 900, { color: '#d94f90', style: 'single', drawOrder: 'simultaneous' }, 4500);
    this.layer(DataStream, 0, 900, {
      streamCount: 10, color: 'rgba(217, 79, 144, 0.3)', glitchColor: 'rgba(139, 92, 246, 0.3)', speed: .8,
    });
    this.layer(SystemDiagnostic, 900, 1350, {
      color: '#8b5cf6', position: 'left', scrollSpeed: 1.2,
      plainText: true, lines: [
        '> INITIATING DIAGNOSTIC SCAN...', '> ANALYZING NEURAL PATHWAYS...',
        '> CORRUPTION DETECTION ACTIVE...', `> ${customText || 'MEMORY INTEGRITY: COMPROMISED'}`,
        '> SCAN PROGRESS: 67%', '> ANOMALIES DETECTED: 3', '> STABILIZING SYSTEMS...',
      ],
    });
    this.layer(HexagonGrid, 2250, 1575, {
      rows: 5, cols: 7, hexSize: 45, color: nsfw ? '#8b5cf6' : '#d94f90',
    }, 4500, 400);
    this.layer(CorruptionWave, 3825, 675, {
      waveCount: 25, color: nsfw ? '#d94f90' : '#8b5cf6', intensity: 1.5,
    });
  }
}
