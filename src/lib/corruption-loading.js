/**
 * Corruption Loading Animation
 * A dramatic loading screen with corrupted text, glyphs, and multi-language phrases
 *
 * Usage:
 * import { showCorruptionLoading } from './corruption-loading.js';
 * showCorruptionLoading();
 *
 * Or auto-initialize:
 * <script type="module" src="corruption-loading.js"></script>
 */

import phrasesData from '../data/phrases.data.js';
import charsetsData from '../data/charsets.data.js';

// The implementation lives in an IIFE (it predates this file being an ES
// module). It supplies the playback functions used by the public API below.
const playbackKey = 'corruptionLoadingLastPlayed';

/** Allow the next unforced call to play, without changing other site storage. */
export function resetLoadingTimer() {
  localStorage.removeItem(playbackKey);
}

let _showCorruptionLoading;
let _cancelLoading;

(function() {
  'use strict';

  // Check if loading animation should play (72-hour expiration)
  function shouldPlayLoading(hours) {
    const lastPlayed = localStorage.getItem(playbackKey);
    if (!lastPlayed) return true;

    const now = Date.now();
    const lastPlayedTime = parseInt(lastPlayed);
    const hoursSinceLastPlay = (now - lastPlayedTime) / (1000 * 60 * 60);

    // Allow playback when the configured interval has elapsed
    return hoursSinceLastPlay >= hours;
  }

  // Mark loading animation as played
  function markLoadingPlayed() {
    localStorage.setItem(playbackKey, Date.now().toString());
  }

  // Inline timer tracking (IIFE can't import ES modules)
  const _timers = { _t: new Set(), _i: new Set() };
  function _setTimeout(fn, delay) {
    const id = setTimeout(() => { _timers._t.delete(id); fn(); }, delay);
    _timers._t.add(id);
    return id;
  }
  function _setInterval(fn, delay) {
    const id = setInterval(fn, delay);
    _timers._i.add(id);
    return id;
  }
  function _clearAllTimers() {
    _timers._t.forEach(id => clearTimeout(id));
    _timers._i.forEach(id => clearInterval(id));
    _timers._t.clear();
    _timers._i.clear();
  }

  // Cancel loading screen early
  function cancelLoading() {
    _clearAllTimers();
    const screen = document.getElementById('corruption-loading-screen');
    if (screen) screen.remove();
    const styles = document.getElementById('corruption-loading-styles');
    if (styles) styles.remove();
  }

  // Main function to show loading screen
  function showCorruptionLoading(options = {}) {
    const config = {
      duration: options.duration || 8000,
      checkInterval: options.checkInterval || 72, // hours
      force: options.force || false,
      ...options
    };

    // Check if should play (unless forced)
    if (!config.force && !shouldPlayLoading(config.checkInterval)) {
      return false;
    }

    // Replaying replaces the entire previous screen and its pending timers.
    cancelLoading();
    if (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
    markLoadingPlayed();

    // Inject styles
    const style = document.createElement("style");
    style.id = "corruption-loading-styles";
    style.textContent = `
      @keyframes ct-loader-corruptPulse {
        0%, 100% { opacity: 0.1; transform: scale(1) translateY(0); }
        50% { opacity: 0.25; transform: scale(1.05) translateY(-10px); }
      }

      @keyframes ct-loader-scanlines {
        0% { background-position: 0 0; }
        100% { background-position: 0 10px; }
      }

      @keyframes ct-loader-glitch {
        0% { transform: translate(0); }
        20% { transform: translate(-2px, 2px); }
        40% { transform: translate(-2px, -2px); }
        60% { transform: translate(2px, 2px); }
        80% { transform: translate(2px, -2px); }
        100% { transform: translate(0); }
      }

      @keyframes ct-loader-tear {
        0%, 90%, 100% { transform: none; }
        91%, 93% { transform: translateY(-2px); }
        94%, 96% { transform: translateY(2px); }
        97%, 99% { transform: translateY(-1px); }
      }

      @keyframes ct-loader-typing {
        from { width: 0; } 
        to { width: 100%; } 
      }

      @keyframes ct-loader-blink {
        50% { border-color: transparent; } 
      }

      @keyframes ct-loader-fill {
        0% { width: 0%; } 
        100% { width: 100%; } 
      }

      #corruption-loading-screen .corrupt-stream {
        position: absolute;
        width: 100%;
        height: 100%;
        top: 0;
        left: 0;
        pointer-events: none;
        background:
          repeating-linear-gradient(0deg, rgba(217, 79, 144, 0.03), rgba(217, 79, 144, 0.03) 2px, transparent 2px, transparent 4px),
          repeating-linear-gradient(90deg, rgba(217, 79, 144, 0.02), rgba(217, 79, 144, 0.02) 1px, transparent 1px, transparent 2px);
        background-size: 100% 4px, 2px 100%;
        animation: ct-loader-scanlines 0.3s linear infinite;
      }

      #corruption-loading-screen .corrupt-glyph {
        position: absolute;
        font-size: 3rem;
        color: rgba(217, 79, 144, 0.15);
        font-weight: bold;
        animation: ct-loader-corruptPulse 2s ease-in-out infinite, ct-loader-glitch 0.4s ease-in-out infinite;
        pointer-events: none;
        z-index: 10;
      }

      #corruption-loading-screen .crt-overlay {
        position: absolute;
        inset: 0;
        background: repeating-linear-gradient(to bottom, rgba(255, 255, 255, 0.03), rgba(255, 255, 255, 0.03) 1px, transparent 1px, transparent 4px);
        pointer-events: none;
        z-index: 999;
        animation: ct-loader-tear 5s infinite;
      }

      #corruption-loading-screen .floating-text {
        position: absolute;
        animation: ct-loader-glitch 2.4s steps(4) infinite alternate;
        width: 28%;
        pointer-events: none;
        overflow: hidden;
        text-overflow: ellipsis;
        text-align: left;
        white-space: nowrap;
        text-shadow: 0 0 4px var(--accent);
        opacity: .48;
        color: var(--text-secondary);
      }

      #corruption-loading-screen .typing-large {
        font-size: clamp(10px, 3.4vw, 1.8rem);
        z-index: 12;
        max-width: min(94vw, 37ch);
        text-align: left;
        white-space: nowrap;
        border-right: 2px solid var(--text);
        overflow: hidden;
        width: 0;
        animation: ct-loader-typing ${config.duration * .32}ms steps(40, end) forwards, ct-loader-blink 0.8s step-end infinite;
        letter-spacing: .03em;
        color: var(--accent);
        text-shadow: 0 0 4px var(--accent);
      }

      #corruption-loading-screen .grow-text {
        position: absolute;
        bottom: max(10%, 34px);
        font-size: clamp(10px, 3.4vw, 1.8rem);
        z-index: 12;
        white-space: nowrap;
        overflow: hidden;
        border-right: 2px solid var(--text);
        width: auto;
        animation: ct-loader-blink 0.8s step-end infinite;
        letter-spacing: .02em;
        color: var(--accent-light);
        text-shadow: 0 0 8px var(--accent);
      }

      #corruption-loading-screen .progress-bar {
        position: absolute;
        bottom: 2%;
        width: 90%;
        max-width: 400px;
        height: 24px;
        background: var(--glass);
        border: 1px solid var(--border);
        border-radius: 1px;
        overflow: hidden;
        box-shadow: 0 0 20px rgba(217, 79, 144, 0.15);
      }

      #corruption-loading-screen .progress-fill {
        height: 100%;
        background: var(--gradient-accent);
        width: 0%;
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0 6px;
        font-size: 0.9rem;
        animation: ct-loader-fill ${config.duration * 0.7 / 1000}s linear forwards;
        color: white;
        font-weight: 600;
        letter-spacing: .02em;
      }

      #corruption-loading-screen .glyph {
        white-space: pre;
        display: inline-block;
        animation: ct-loader-glitch .32s steps(2) 1;
      }

      #corruption-loading-screen {
        position: fixed;
        inset: 0;
        background: var(--bg);
        z-index: 9999;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-direction: column;
        font-family: var(--font-mono, 'Courier New', monospace);
        color: var(--text);
        text-align: center;
        transition: opacity 1s ease;
        overflow: hidden;
      }
    `;

    document.head.appendChild(style);

    // Create loading screen
    const loadingScreen = document.createElement("div");
    loadingScreen.id = "corruption-loading-screen";

    // Static HTML only — no interpolated variables, safe from XSS
    loadingScreen.innerHTML = `
      <div class="corrupt-stream"></div>
      <div class="crt-overlay"></div>
      <div class="typing-large" id="typing-text">:: CORRUPTION INJECTION ENGAGED ::</div>
      <div class="grow-text" id="grow-text"></div>
      <div class="progress-bar"><div class="progress-fill" id="progress-fill"></div></div>
    `;

    document.body.prepend(loadingScreen);

    // Create corrupted glyph particles
    const glyphSymbols = ["☣", "☭", "☾", "⚔", "✡", "☯", "⚡", "♟", "◆", "✦"];
    for (let i = 0; i < 8; i++) {
      const glyph = document.createElement("div");
      glyph.className = "corrupt-glyph";
      glyph.textContent = glyphSymbols[i % glyphSymbols.length];
      glyph.style.left = (Math.random() * 80 + 10) + "%";
      glyph.style.top = (Math.random() * 60 + 20) + "%";
      glyph.style.animationDelay = (i * 0.3) + "s";
      loadingScreen.appendChild(glyph);
    }

    // Pull from canonical JSON (was inlined pre-0.2.0)
    const pool = config.nsfw === true ? phrasesData.nsfw : phrasesData.sfw;
    const phraseList = [...pool.english.memory, ...pool.english.void];
    const romanji = [...pool.romaji.memory, ...pool.romaji.void];
    const japaneseList = [...pool.japanese.memory, ...pool.japanese.void];
    const glyphs = charsetsData.symbols.split('');

    // Type glyph text
    function typeGlyphText(targetId, text, delay = 100) {
      const target = document.getElementById(targetId);
      if (!target) return;
      
      target.innerHTML = '';
      let i = 0;
      const interval = _setInterval(() => {
        if (i >= text.length) { clearInterval(interval); _timers._i.delete(interval); return; }
        const span = document.createElement('span');
        span.className = 'glyph';
        span.textContent = text[i];
        target.appendChild(span);
        i++;
      }, delay);
    }

    // Create floating text phrases
    const allPhrases = [...new Set([...phraseList, ...romanji, ...japaneseList])];
    // Reserve the center for the headline and the lower fifth for progress.
    // Each column has its own lanes, so a long phrase cannot hide another.
    for (let i = 0; i < 12; i++) {
      const p = document.createElement("div");
      p.className = "floating-text";
      const pick = Math.floor(Math.random() * allPhrases.length);
      p.textContent = allPhrases.splice(pick, 1)[0];
      p.style.left = (4 + 32 * (i % 3)) + "%";
      p.style.top = [10, 25, 65, 74][Math.floor(i / 3)] + "%";
      p.style.animationDelay = (-Math.random() * 2) + "s";
      p.style.fontSize = 'clamp(10px, 1.65vw, 24px)';
      loadingScreen.appendChild(p);
    }

    // Setup progress bar
    const progressText = document.getElementById("progress-fill");
    const phrase = "C O R R U P T E D";
    const chars = phrase.replace(/\s/g, '').split('');

    chars.forEach((char, index) => {
      const span = document.createElement("span");
      span.className = "glyph";
      span.textContent = glyphs[index % glyphs.length];
      span.style.flex = '1';
      progressText.appendChild(span);
    });

    // Resolve the last glyph by 80% of the requested duration.
    [...progressText.children].forEach((span, idx) => {
      _setTimeout(() => {
        span.textContent = chars[idx];
      }, config.duration * (.35 + .45 * (idx + 1) / chars.length));
    });
    const status = "Initializing corruption protocols...";
    _setTimeout(() => {
      typeGlyphText("grow-text", status, config.duration * .4 / status.length);
    }, config.duration * .3);

    // Remove loading screen
    _setTimeout(() => {
      loadingScreen.style.opacity = "0";
      _setTimeout(cancelLoading, 1000);
    }, config.duration);

    return loadingScreen;
  }

  // Auto-initialize on page load (if not disabled)
  if (typeof window !== 'undefined') {
    // Check for data attribute to disable auto-init
    if (!document.documentElement.hasAttribute('data-no-corruption-loading')) {
      // Wait for DOM to be ready
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
          showCorruptionLoading();
        });
      } else {
        showCorruptionLoading();
      }
    }

    // Export for manual use
    window.showCorruptionLoading = showCorruptionLoading;
    window.CorruptionLoading = { show: showCorruptionLoading, cancel: cancelLoading };
  }

  // Hand the public surface out to module scope. Unconditional — unlike the
  // window attach above, this must also happen in Node and during SSR.
  _showCorruptionLoading = showCorruptionLoading;
  _cancelLoading = cancelLoading;

  // Export for modules
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { showCorruptionLoading, cancelLoading, resetLoadingTimer };
  }
})();

/** Show the loading screen, or return false if the playback interval has not elapsed.
 * @param {object} [options] - Playback settings
 * @param {boolean} [options.nsfw=false] - Opt in to explicit background phrases
 * @param {boolean} [options.force=false] - Play even during the waiting period
 * @param {number} [options.duration=8000] - Milliseconds before fading
 * @param {number} [options.checkInterval=72] - Hours between unforced plays
 */
export function showCorruptionLoading(options = {}) {
  return _showCorruptionLoading(options);
}

/** Stop all pending animation timers and remove the loading screen and its styles. */
export function cancelLoading() {
  _cancelLoading();
}

