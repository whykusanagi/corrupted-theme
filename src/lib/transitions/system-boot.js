import { ASCIIBorder, SystemDiagnostic, TerminalPrompt } from '../animation-blocks.js';
import { Scene } from './_scene.js';

export class SystemBoot extends Scene {
  static duration = 5000;
  static black = true;

  compose({ customText }) {
    this.layer(ASCIIBorder, 0, 1250, { color: '#d94f90', style: 'double', drawOrder: 'clockwise' }, 5000);
    const log = { plainText: true, color: '#8b5cf6', position: 'left' };
    if (customText) log.lines = [
      '> SYSTEM BOOT INITIATED...', '> LOADING NEURAL PROTOCOLS...',
      '> ESTABLISHING MATRIX CONNECTION...', `> ${customText}`,
      '> CORRUPTION LEVEL: 89%', '> ALL SYSTEMS OPERATIONAL',
    ];
    this.layer(SystemDiagnostic, 1250, 2000, log, 5000);
    this.layer(TerminalPrompt, 3000, 1700, {
      commands: ['system@abyss:~$ init --complete', '> Boot sequence complete.', '> System ready for operation.'],
      color: '#d94f90', position: 'bottom-left', fitDuration: true,
    }, 5000);
  }
}
