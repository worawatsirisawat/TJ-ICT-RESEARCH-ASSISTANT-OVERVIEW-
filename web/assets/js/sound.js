// Optional sound, made entirely in the browser with Web Audio (no audio files).
// On by default, but browsers only allow sound after the visitor first taps or presses a key, so it starts then.
// Ambient: soft water, breeze, occasional birds and droplets, a quiet pad.
// Interface: glass tick on clicks, a two-note chime for windows and answers.
const KEY = "tjsif-sound";
const DEF = { amb: true, ambVol: 0.5, ui: true, uiVol: 0.5 }; // on by default; browsers still wait for the first tap or key press
export const prefs = (() => { try { return { ...DEF, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { return { ...DEF }; } })();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch {} };

let ctx = null, ambBus, uiBus, ambNodes = null, birdTimer = 0, dropTimer = 0;
const listeners = new Set();
export const onChange = (fn) => listeners.add(fn);
const emit = () => listeners.forEach((f) => f(prefs, !!ambNodes));

function ensure() {
  if (ctx) { if (ctx.state === "suspended") ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
  ctx = new AC();
  ambBus = ctx.createGain(); ambBus.gain.value = 0; ambBus.connect(ctx.destination);
  uiBus = ctx.createGain(); uiBus.gain.value = prefs.uiVol * 0.6; uiBus.connect(ctx.destination);
  return ctx;
}

function noiseBuffer(kind) {
  const len = ctx.sampleRate * 4, b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    if (kind === "brown") { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w;
  }
  return b;
}
function loopNoise(kind) { const s = ctx.createBufferSource(); s.buffer = noiseBuffer(kind); s.loop = true; return s; }
function lfo(freq, depth, target, offset) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = freq; g.gain.value = depth;
  o.connect(g); g.connect(target); if (offset != null) target.value = offset; o.start(); return o;
}

function startAmbient() {
  if (!ensure() || ambNodes) return;
  const n = [];
  // water: brown noise through a band-pass, gently swelling
  const water = loopNoise("brown"), wf = ctx.createBiquadFilter(), wg = ctx.createGain();
  wf.type = "bandpass"; wf.frequency.value = 520; wf.Q.value = 0.6; wg.gain.value = 0.35;
  water.connect(wf); wf.connect(wg); wg.connect(ambBus); water.start(); n.push(water, lfo(0.07, 0.15, wg.gain, 0.35));
  // breeze: white noise, low-passed, filter sweeping slowly
  const wind = loopNoise("white"), lf = ctx.createBiquadFilter(), lg = ctx.createGain();
  lf.type = "lowpass"; lf.Q.value = 0.4; lg.gain.value = 0.035;
  wind.connect(lf); lf.connect(lg); lg.connect(ambBus); wind.start(); n.push(wind, lfo(0.045, 260, lf.frequency, 420));
  // pad: soft major chord, slowly breathing
  const padG = ctx.createGain(), padF = ctx.createBiquadFilter(); padF.type = "lowpass"; padF.frequency.value = 900; padG.gain.value = 0.028;
  padF.connect(padG); padG.connect(ambBus);
  for (const f of [196, 246.94, 293.66, 369.99]) { const o = ctx.createOscillator(); o.type = "sine"; o.frequency.value = f; o.detune.value = (Math.random() - 0.5) * 8; o.connect(padF); o.start(); n.push(o); }
  n.push(lfo(0.06, 0.016, padG.gain, 0.028));
  ambNodes = n;
  const birds = () => { if (!ambNodes) return; bird(); birdTimer = setTimeout(birds, 3500 + Math.random() * 7000); };
  const drops = () => { if (!ambNodes) return; drop(); dropTimer = setTimeout(drops, 1800 + Math.random() * 4200); };
  birdTimer = setTimeout(birds, 1500); dropTimer = setTimeout(drops, 900);
  ambBus.gain.setTargetAtTime(prefs.ambVol * 0.7, ctx.currentTime, 0.8);
}
function stopAmbient() {
  if (!ambNodes) return;
  clearTimeout(birdTimer); clearTimeout(dropTimer);
  const nodes = ambNodes; ambNodes = null;
  ambBus.gain.setTargetAtTime(0, ctx.currentTime, 0.25);
  setTimeout(() => nodes.forEach((x) => { try { x.stop(); } catch {} }), 1200);
}

function tone(freq, t0, dur, gain, type = "sine", bus = uiBus, sweepTo) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (sweepTo) o.frequency.exponentialRampToValueAtTime(sweepTo, t0 + dur * 0.8);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(gain, t0 + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(bus); o.start(t0); o.stop(t0 + dur + 0.05);
}
function bird() {
  const t = ctx.currentTime, notes = 2 + Math.floor(Math.random() * 3), base = 2400 + Math.random() * 1400;
  for (let i = 0; i < notes; i++) tone(base * (1 + Math.random() * 0.2), t + i * 0.13, 0.1, 0.05, "sine", ambBus, base * 1.35);
}
function drop() { const t = ctx.currentTime, f = 700 + Math.random() * 500; tone(f, t, 0.18, 0.07, "sine", ambBus, f * 2.1); }

// ---------- public ----------
export function click() { if (!prefs.ui || !ensure()) return; const t = ctx.currentTime; tone(2100, t, 0.07, 0.12); tone(4200, t, 0.05, 0.04); }
export function chime() { if (!prefs.ui || !ensure()) return; const t = ctx.currentTime; tone(1318.5, t, 0.5, 0.1); tone(1975.5, t + 0.11, 0.7, 0.08); }
export function whoosh() { if (!prefs.ui || !ensure()) return; const t = ctx.currentTime; tone(520, t, 0.22, 0.06, "triangle", uiBus, 1240); }

export function setAmbient(on) { prefs.amb = on; save(); on ? startAmbient() : stopAmbient(); emit(); }
export function setUi(on) { prefs.ui = on; save(); if (on) { ensure(); chime(); } emit(); }
export function setAmbVol(v) { prefs.ambVol = v; save(); if (ctx && ambNodes) ambBus.gain.setTargetAtTime(v * 0.7, ctx.currentTime, 0.1); emit(); }
export function setUiVol(v) { prefs.uiVol = v; save(); if (ctx) uiBus.gain.setTargetAtTime(v * 0.6, ctx.currentTime, 0.05); emit(); }
export const ambientPlaying = () => !!ambNodes;

// Browsers only allow audio after a user gesture: if the visitor left ambient on, resume at their first click.
if (prefs.amb) {
  const resume = (e) => { if (e.target?.closest?.("[data-amb]")) return; // the play button handles itself
    removeEventListener("pointerdown", resume, true); removeEventListener("keydown", resume, true); if (prefs.amb) startAmbient(); emit(); };
  addEventListener("pointerdown", resume, true); addEventListener("keydown", resume, true);
}
// Glass tick on links and buttons (when interface sounds are on).
addEventListener("click", (e) => { if (e.target.closest?.("a,button,[role=button],summary")) click(); }, true);
