// Drive the meter from the packaged speech fixture. No mic or audible output.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const playwright = require('playwright');
const root = process.env.THEME_PACKAGE_ROOT || path.resolve(__dirname, '../..');
const engines = process.argv.length > 2 ? process.argv.slice(2) : ['chromium', 'firefox', 'webkit'];

for (const engine of engines) test(engine + ' · spectrum and speech envelope', { timeout: 30000 }, async t => {
  const browser = await playwright[engine].launch();
  t.after(() => browser.close());
  const page = await browser.newPage();
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== 'https://theme.test') return route.abort();
    if (url.pathname === '/') return route.fulfill({ contentType: 'text/html', body:
      '<!doctype html><button>Start</button><canvas style="width:300px;height:120px"></canvas>' });
    return route.fulfill({ path: path.join(root, url.pathname) });
  });
  await page.goto('https://theme.test/');
  await page.evaluate(async offline => {
    const { AudioSpectrum } = await import('/src/lib/audio-spectrum.js');
    const { rms, smoothRms, mouthTarget, approach } = await import('/src/core/lipsync.js');
    const data = await (await fetch('/examples/assets/voice-line.mp3')).arrayBuffer();
    document.querySelector('button').onclick = () => { window.result = exercise(); };
    async function exercise() {
      // Headless Firefox on Linux has no output device for resume().
      const context = offline ? new OfflineAudioContext(1, 4096, 44100) : new AudioContext();
      if (!offline) await context.resume();
      const canvas = document.querySelector('canvas');
      const spectrum = new AudioSpectrum(canvas, {
        reconnectDestination: offline, reducedMotion: offline
      });
      try {
        const speech = context.createBufferSource();
        speech.buffer = await context.decodeAudioData(data);
        const monitor = context.createAnalyser();
        const silence = context.createGain();
        silence.gain.value = 0;
        speech.connect(monitor);
        monitor.connect(silence);
        silence.connect(context.destination);
        if (!offline) {
          const media = new Audio();
          spectrum.setSource(media).setSource(null).setSource(media);
        }
        spectrum.setSource(context.createGain()).setSource(speech);
        // Include the strongest speech sample even in a short offline render.
        const channel = speech.buffer.getChannelData(0);
        let peak = 0;
        for (let i = 1; i < channel.length; i++) {
          if (Math.abs(channel[i]) > Math.abs(channel[peak])) peak = i;
        }
        speech.loop = true;
        speech.start(0, Math.max(0, peak / speech.buffer.sampleRate - 0.075));
        const samples = new Float32Array(monitor.fftSize);
        const firstFrame = canvas.toDataURL();
        if (offline) await context.startRendering();
        spectrum.start();
        let weight = 0, smoothed = 0;
        const deadline = performance.now() + 6500;
        while (performance.now() < deadline) {
          if (!offline) await new Promise(requestAnimationFrame);
          monitor.getFloatTimeDomainData(samples);
          smoothed = smoothRms(smoothed, rms(samples));
          weight = approach(weight, mouthTarget(smoothed));
          if (offline || (weight > 0 && spectrum.levels.rms > 0 && canvas.toDataURL() !== firstFrame)) break;
        }
        const responsive = spectrum.levels.rms > 0 && weight > 0 && weight <= 1 && canvas.toDataURL() !== firstFrame;
        spectrum.setSource(null);
        const cleared = Object.values(spectrum.levels).every(v => v === 0);
        spectrum.destroy();
        // A blanket disconnect() would have removed this caller-owned branch.
        speech.disconnect(monitor);
        return { responsive, cleared, state: context.state };
      } finally {
        spectrum.destroy();
        if (!offline) await context.close();
      }
    }
  }, engine === 'firefox');
  await page.click('button');
  assert.deepEqual(await page.evaluate(() => window.result), { responsive: true, cleared: true, state: engine === 'firefox' ? 'closed' : 'running' });
});
