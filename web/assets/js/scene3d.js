// Hero 3D scene: a floating grass island with a glossy PC.
// Original characters in the event's colours. Drag to turn the island.
import * as THREE from "../vendor/three.module.min.js";

export function mountScene(host, { still = false } = {}) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" }); }
  catch (e) { return false; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 6.2, 19); camera.lookAt(0, 2.6, 0);

  scene.add(new THREE.HemisphereLight(0xcff1ff, 0x5fc94a, 1.25));
  const sun = new THREE.DirectionalLight(0xffffff, 2.2);
  sun.position.set(6, 12, 8); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 9, bottom: -4 });
  scene.add(sun);
  const rim = new THREE.DirectionalLight(0x8fe0ff, 1.2); rim.position.set(-8, 5, -6); scene.add(rim);

  const world = new THREE.Group(); scene.add(world);
  const gloss = (color, extra = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.12, ...extra });

  // ---------- island ----------
  const island = new THREE.Group(); world.add(island);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(4.3, 4.1, 0.55, 48), gloss(0x55c84a));
  top.receiveShadow = true; island.add(top);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.18, 12, 64), gloss(0x8fe25e)); lip.rotation.x = Math.PI / 2; lip.position.y = 0.2; island.add(lip);
  const soil = new THREE.Mesh(new THREE.ConeGeometry(4.1, 3.4, 9, 1), gloss(0x9a6a43, { roughness: 0.6 }));
  soil.rotation.x = Math.PI; soil.position.y = -1.95; island.add(soil);
  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.75), gloss(0x7fe6ff, { transparent: true, opacity: 0.85, roughness: 0.05 }));
  crystal.position.set(0, -4.1, 0); island.add(crystal);
  const tufts = [];
  for (let i = 0; i < 26; i++) {
    const a = Math.random() * Math.PI * 2, r = 1.6 + Math.random() * 2.4;
    const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.6 + Math.random() * 0.4, 5), gloss(i % 3 ? 0x3fb54a : 0xa6e36b));
    tuft.position.set(Math.cos(a) * r, 0.5, Math.sin(a) * r); tuft.userData.ph = Math.random() * 6; tufts.push(tuft); island.add(tuft);
  }
  for (const [x, z, c] of [[-3, 1.6, 0xffd23f], [2.9, 2.1, 0xff7ab8], [3.2, -1.2, 0xffffff], [-2.4, -2.4, 0xffd23f]]) { // flowers
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 8), gloss(c)); f.position.set(x, 0.6, z); island.add(f);
  }

  // little glossy PC on the island
  const pc = new THREE.Group(); pc.position.set(0.2, 0.28, 0.3); pc.rotation.y = -0.25; pc.scale.setScalar(1.5); island.add(pc);
  const screenTex = canvasTex(256, 192, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, "#5cc8ff"); grd.addColorStop(1, "#0b74e0");
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    g.fillStyle = "rgba(255,255,255,.35)"; g.beginPath(); g.ellipse(w * .3, 10, w * .6, 60, -0.2, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#fff"; g.font = "bold 64px sans-serif"; g.textAlign = "center"; g.fillText("TJ", w / 2, h / 2 + 10);
    g.font = "bold 26px sans-serif"; g.fillText("SIF 2026", w / 2, h / 2 + 50);
  });
  const mon = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.15, 0.9), gloss(0xf4f8fb)); mon.position.y = 1.15; mon.castShadow = true; pc.add(mon);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 0.92), new THREE.MeshBasicMaterial({ map: screenTex })); scr.position.set(0, 1.17, 0.46); pc.add(scr);
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.35, 0.55, 16), gloss(0xdfe9f2)); stand.position.y = 0.35; pc.add(stand);

  // ---------- floating bubbles ----------
  const bubbles = [];
  const bubMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.28, roughness: 0, clearcoat: 1, metalness: 0, iridescence: 1, iridescenceIOR: 1.3 });
  for (let i = 0; i < 9; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.2 + Math.random() * 0.35, 24, 16), bubMat);
    b.position.set((Math.random() - .5) * 13, Math.random() * 9 - 3, (Math.random() - .5) * 5 - 1); b.userData.v = 0.4 + Math.random() * 0.6;
    bubbles.push(b); world.add(b);
  }

  // ---------- interaction ----------
  let targetY = 0, curY = 0, dragging = false, lastX = 0;
  const el = renderer.domElement;
  el.style.touchAction = "pan-y"; el.setAttribute("aria-hidden", "true");
  el.addEventListener("pointerdown", (e) => { dragging = true; lastX = e.clientX; });
  addEventListener("pointerup", () => (dragging = false));
  addEventListener("pointermove", (e) => { if (dragging) { targetY += (e.clientX - lastX) * 0.01; lastX = e.clientX; } });

  function size() {
    const w = host.clientWidth, h = host.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.position.z = w / h < 0.9 ? 23 : 19; camera.updateProjectionMatrix();
  }
  new ResizeObserver(size).observe(host); size();

  const clock = new THREE.Clock(); let visible = true, raf = 0;
  function frame() {
    const t = clock.getElapsedTime();
    curY += (targetY + Math.sin(t * 0.25) * 0.35 - curY) * 0.06; world.rotation.y = curY;
    island.position.y = Math.sin(t * 0.9) * 0.18;
    tufts.forEach((tf) => (tf.rotation.z = Math.sin(t * 2 + tf.userData.ph) * 0.18));
    crystal.rotation.y = t * 0.8;
    bubbles.forEach((b) => { b.position.y += b.userData.v * 0.012; if (b.position.y > 8) b.position.y = -4; });
    renderer.render(scene, camera);
    if (!still && visible) raf = requestAnimationFrame(frame);
  }
  frame();
  if (!still) {
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; cancelAnimationFrame(raf); if (visible) raf = requestAnimationFrame(frame); }).observe(host);
    document.addEventListener("visibilitychange", () => { visible = !document.hidden; cancelAnimationFrame(raf); if (visible) raf = requestAnimationFrame(frame); });
  }
  return true;

  // ---------- helpers ----------
  function canvasTex(w, h, draw) {
    const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return tx;
  }
  function avatar({ shirt, stripe, pants, hair, flag }) {
    const g = new THREE.Group(); g.scale.setScalar(0.62);
    const skin = gloss(0xf2c9a0, { roughness: 0.5, clearcoat: 0.3 });
    const torsoTex = canvasTex(256, 256, (c, w, h) => {
      c.fillStyle = shirt; c.fillRect(0, 0, w, h);
      c.fillStyle = stripe; c.beginPath(); c.moveTo(0, 40); c.lineTo(60, 0); c.lineTo(w, h - 60); c.lineTo(w - 60, h); c.closePath(); c.fill();
      c.fillStyle = "#fff"; c.beginPath(); c.arc(70, 190, 40, 0, Math.PI * 2); c.fill();
      c.fillStyle = "#1b3a87"; c.font = "bold 42px sans-serif"; c.textAlign = "center"; c.fillText("T", 58, 204);
      c.fillStyle = "#e3203a"; c.fillText("J", 84, 204);
      // flag patch
      if (flag === "TH") { [["#a51931", 0], ["#f4f5f8", 1], ["#2d2a4a", 2], ["#f4f5f8", 4], ["#a51931", 5]].forEach(([col, i]) => { c.fillStyle = col; c.fillRect(160, 60 + i * 8, 60, i === 2 ? 16 : 8); }); }
      else { c.fillStyle = "#fff"; c.fillRect(160, 60, 60, 40); c.strokeStyle = "#ccd"; c.strokeRect(160, 60, 60, 40); c.fillStyle = "#bc002d"; c.beginPath(); c.arc(190, 80, 11, 0, Math.PI * 2); c.fill(); }
    });
    const shirtCol = new THREE.Color(shirt);
    const torso = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 1),
      [gloss(shirtCol), gloss(shirtCol), gloss(shirtCol), gloss(shirtCol), gloss(0xffffff, { map: torsoTex }), gloss(shirtCol)]);
    torso.position.y = 3; torso.castShadow = true; g.add(torso);
    const faceTex = canvasTex(256, 256, (c, w, h) => {
      c.fillStyle = "#f2c9a0"; c.fillRect(0, 0, w, h);
      c.fillStyle = "#1c1c2a"; [[86, 112], [170, 112]].forEach(([x, y]) => { c.beginPath(); c.ellipse(x, y, 14, 20, 0, 0, Math.PI * 2); c.fill(); });
      c.fillStyle = "#fff"; [[90, 104], [174, 104]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 5, 0, Math.PI * 2); c.fill(); });
      c.fillStyle = "rgba(255,120,140,.55)"; [[62, 150], [194, 150]].forEach(([x, y]) => { c.beginPath(); c.ellipse(x, y, 18, 10, 0, 0, Math.PI * 2); c.fill(); });
      c.strokeStyle = "#1c1c2a"; c.lineWidth = 8; c.lineCap = "round"; c.beginPath(); c.arc(128, 150, 26, 0.2 * Math.PI, 0.8 * Math.PI); c.stroke();
    });
    const head = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.2, 1.2), [skin, skin, skin, skin, gloss(0xffffff, { map: faceTex, roughness: 0.5, clearcoat: 0.3 }), skin]);
    head.position.y = 4.62; head.castShadow = true; g.add(head);
    const hairM = gloss(hair, { roughness: 0.4 });
    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.42, 1.32), hairM); cap.position.set(0, 5.12, -0.03); g.add(cap);
    const back = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.9, 0.3), hairM); back.position.set(0, 4.78, -0.55); g.add(back);
    const phones = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.07, 8, 24, Math.PI), gloss(0x39a8f0)); phones.position.y = 4.75; g.add(phones);
    const limb = (x, y, mat) => { const pivot = new THREE.Group(); pivot.position.set(x, y, 0); const m = new THREE.Mesh(new THREE.BoxGeometry(1, 2, 1), mat); m.position.y = -1; m.castShadow = true; pivot.add(m); g.add(pivot); return pivot; };
    g.userData.armL = limb(-1.5, 4, gloss(shirtCol)); g.userData.armR = limb(1.5, 4, gloss(shirtCol));
    for (const a of [g.userData.armL, g.userData.armR]) { const hand = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.5, 1.02), skin); hand.position.y = -1.78; a.add(hand); }
    g.userData.legL = limb(-0.5, 2, gloss(pants)); g.userData.legR = limb(0.5, 2, gloss(pants));
    for (const l of [g.userData.legL, g.userData.legR]) { const shoe = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.42, 1.1), gloss(0xffffff)); shoe.position.set(0, -1.8, 0.05); l.add(shoe); }
    g.userData.head = head;
    return g;
  }
  function wave(a, t, ph) {
    const u = a.userData;
    u.armR.rotation.z = 2.6 + Math.sin(t * 5 + ph) * 0.35;
    u.armL.rotation.x = Math.sin(t * 1.6 + ph) * 0.12;
    u.head.rotation.y = Math.sin(t * 0.7 + ph) * 0.25;
    a.position.y = 0.28 + Math.abs(Math.sin(t * 1.6 + ph)) * 0.08;
  }
}
