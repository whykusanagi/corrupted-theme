import { CRTEffects } from '../crt-effects.js';

// Layer times are authored in milliseconds at the scene's native duration.
// One clock controls all starts, holds and exits, even on a shortened run.
export class Scene {
  static playWithOptions = true;

  constructor(container) {
    this.container = container;
    this.isPlaying = false;
    this._layers = [];
  }

  play(options = {}, onComplete) {
    if (this.isPlaying) return;
    const run = Symbol();
    this._run = run;
    this.isPlaying = true;
    const finish = () => {
      if (this._run !== run) return;
      this.stop();
      onComplete?.();
    };
    this._motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (this._motion?.matches) {
      queueMicrotask(finish);
      return;
    }
    this._finish = finish;
    this._motion?.addEventListener('change', finish);
    if (options.nsfw === undefined && options.lewdMode !== undefined) {
      console.warn('lewdMode is deprecated; use nsfw');
    }
    const native = this.constructor.duration;
    const duration = Number.isFinite(options.duration) && options.duration > 0 ? options.duration : native;
    const ratio = duration / native;
    const start = performance.now();
    const tick = now => {
      if (this._run !== run) return;
      const time = Math.max(0, now - start) / ratio;
      if (time >= native) return finish();
      for (const layer of this._layers) {
        if (time < layer.from) continue;
        if (time >= layer.until) {
          layer.block?.destroy();
          layer.block = null;
          continue;
        }
        const age = time - layer.from;
        if (!layer.block) {
          const block = new layer.Type(this.container, {
            seed: options.seed ?? 0, ...layer.options,
            duration: layer.length * (layer.Type.prototype.renderAt ? 1 : ratio),
          });
          layer.block = block;
          if (!block.renderAt) block.play();
        }
        const block = layer.block;
        if (block.renderAt && !layer.held) {
          block.renderAt(age);
          layer.held = age >= layer.length;
        }
        if (layer.fade && time > layer.until - layer.fade) {
          block.element.style.opacity = String((layer.until - time) / layer.fade);
        }
      }
      this._frame = requestAnimationFrame(tick);
    };
    this.compose({ ...options, nsfw: options.nsfw ?? options.lewdMode ?? false });
    if (this.constructor.black) {
      this._background = this.container.ownerDocument.createElement('div');
      const position = this.container === document.body ? 'fixed' : 'absolute';
      this._background.style.cssText = `position:${position};inset:0;background:#000;pointer-events:none;z-index:50`;
      this.container.appendChild(this._background);
    }
    if (options.effects?.scanlines ?? this.constructor.scanlines) {
      this._scanlines = new CRTEffects(this.container).createScanlines();
    }
    tick(start);
  }

  // A held layer remains visible after its animation ends. Only canvas
  // layers use the optional exit fade, leaving DOM blocks' opacity intact.
  layer(Type, from, length, options = {}, until = from + length, fade = 0) {
    this._layers.push({ Type, from, length, options, until, fade });
  }

  stop() {
    this._run = null;
    this.isPlaying = false;
    if (this._frame != null) cancelAnimationFrame(this._frame);
    this._frame = null;
    if (this._finish) this._motion?.removeEventListener('change', this._finish);
    this._finish = null;
    for (const layer of this._layers) layer.block?.destroy();
    this._layers = [];
    this._background?.remove();
    this._scanlines?.remove();
    this._background = this._scanlines = null;
  }

  cleanup() { this.stop(); }
}
