/* global matchMedia, window, document, ResizeObserver, IntersectionObserver, requestAnimationFrame, cancelAnimationFrame */
// About scene: a cut-out photo of Luara (from the waist up) with the things she does floating around her,
// one in each corner: a test-tube rack, a sewing machine, a climbing harness and a laptop with code.
// The things are built in code from simple shapes, like the hero's desk.
//
// mountAboutScene(THREE, addons, container, opts) -> { destroy }
// addons: { RoomEnvironment }

export function mountAboutScene(THREE, addons, container, opts = {}) {
  const o = Object.assign({
    photoUrl: '/about/luara.webp',
    accent: '#10b981',
    reducedMotion: typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches,
  }, opts);
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  let destroyed = false;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  Object.assign(renderer.domElement.style, { width: '100%', height: '100%', display: 'block' });
  renderer.domElement.setAttribute('aria-hidden', 'true');
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 20);
  const target = V(0, 1.3, 0);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new addons.RoomEnvironment(), 0.04).texture;
  scene.environment = envTex; scene.environmentIntensity = 0.6;
  scene.add(new THREE.HemisphereLight(0xe8eef4, 0x262b31, 0.7));
  const key = new THREE.DirectionalLight(0xfff3e6, 2.0); key.position.set(1.5, 3, 2.5); scene.add(key);
  const rim = new THREE.PointLight(new THREE.Color(o.accent), 4, 5, 2); rim.position.set(-1.2, 1.8, -1); scene.add(rim);

  // ---------- items ----------
  const mat = (color, extra = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: new THREE.Color(color), roughness: 0.55, metalness: 0.05 }, extra));
  const add = (parent, geo, m, x = 0, y = 0, z = 0) => { const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); parent.add(me); return me; };

  // a climbing harness: waist belt and two leg loops with orange padding, a belay loop and a carabiner
  function harness() {
    const g = new THREE.Group();
    const webbing = mat('#2B3036', { roughness: 0.8 }), pad = mat('#E4572E', { roughness: 0.7 }), metal = mat('#9AA1A9', { metalness: 0.8, roughness: 0.3 });
    const ring = (r, tube, m, x, y, z, arc = Math.PI * 2) => {
      const t = add(g, new THREE.TorusGeometry(r, tube, 10, 48, arc), m, x, y, z); t.rotation.x = Math.PI / 2 - 0.5; return t;
    };
    ring(0.1, 0.009, webbing, 0, 0.05, 0);
    ring(0.102, 0.016, pad, 0, 0.05, 0, Math.PI); // padding round the back
    for (const sx of [-1, 1]) {
      ring(0.052, 0.008, webbing, sx * 0.055, -0.075, 0.02);
      ring(0.054, 0.014, pad, sx * 0.055, -0.075, 0.02, Math.PI);
    }
    add(g, new THREE.BoxGeometry(0.035, 0.022, 0.01), metal, 0, 0.012, 0.085).rotation.x = -0.5; // buckle
    const belay = add(g, new THREE.TorusGeometry(0.026, 0.006, 8, 24), metal, 0, -0.03, 0.07); belay.scale.set(0.7, 1.2, 1);
    const biner = add(g, new THREE.TorusGeometry(0.03, 0.006, 10, 28), mat('#F2B33D', { metalness: 0.7, roughness: 0.3 }), 0.095, -0.01, 0.03);
    biner.scale.set(0.7, 1.3, 1);
    return g;
  }
  // a white test-tube rack holding coloured samples, two with a pipette in them
  function testTubeRack() {
    const g = new THREE.Group(), white = mat('#F2F2F0', { roughness: 0.4 }), steel = mat('#B8BEC4', { metalness: 0.6, roughness: 0.35 });
    add(g, new THREE.BoxGeometry(0.24, 0.012, 0.075), white, 0, -0.08, 0);
    add(g, new THREE.BoxGeometry(0.24, 0.012, 0.075), white, 0, -0.01, 0);
    for (const sx of [-1, 1]) add(g, new THREE.BoxGeometry(0.012, 0.075, 0.075), white, sx * 0.114, -0.045, 0);
    const glass = mat('#DCEFF7', { transparent: true, opacity: 0.35, roughness: 0.05, metalness: 0.0 });
    const liquids = ['#4AA8F0', o.accent, '#4AA8F0', '#7FC8F8'];
    liquids.forEach((color, i) => {
      const x = -0.075 + i * 0.05;
      add(g, new THREE.CylinderGeometry(0.012, 0.012, 0.15, 18, 1, true), glass, x, 0.0, 0);
      add(g, new THREE.SphereGeometry(0.012, 14, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), glass, x, -0.075, 0);
      add(g, new THREE.CylinderGeometry(0.0105, 0.0105, 0.06 + (i % 2) * 0.02, 18), mat(color, { roughness: 0.2, transparent: true, opacity: 0.9 }), x, -0.045 + (i % 2) * 0.01, 0);
      if (i % 2 === 0) {
        add(g, new THREE.CylinderGeometry(0.0035, 0.0035, 0.2, 10), steel, x, 0.06, 0);
        add(g, new THREE.CylinderGeometry(0.007, 0.007, 0.03, 12), mat('#3D7FD9'), x, 0.165, 0);
      }
    });
    return g;
  }
  function sewingMachine() {
    const g = new THREE.Group(), body = mat('#F2F0EC', { roughness: 0.35 }), dark = mat('#2B3036'), blue = mat('#5B8FD9');
    add(g, new THREE.BoxGeometry(0.24, 0.032, 0.1), body, 0, -0.075, 0);
    add(g, new THREE.BoxGeometry(0.06, 0.12, 0.08), body, 0.085, 0.0, 0);
    add(g, new THREE.BoxGeometry(0.22, 0.05, 0.075), body, 0.0, 0.075, 0);
    add(g, new THREE.BoxGeometry(0.05, 0.075, 0.065), body, -0.09, 0.04, 0);
    add(g, new THREE.BoxGeometry(0.17, 0.008, 0.077), blue, -0.01, 0.055, 0); // stripe along the arm
    add(g, new THREE.CylinderGeometry(0.003, 0.003, 0.05, 8), dark, -0.09, -0.02, 0.01); // needle
    const wheel = add(g, new THREE.CylinderGeometry(0.038, 0.038, 0.016, 28), mat('#C9CDD1', { metalness: 0.4 }), 0.122, 0.05, 0); wheel.rotation.z = Math.PI / 2;
    add(g, new THREE.CylinderGeometry(0.014, 0.014, 0.03, 18), mat(o.accent), 0.03, 0.115, 0); // thread spool
    add(g, new THREE.CylinderGeometry(0.018, 0.018, 0.004, 18), body, 0.03, 0.131, 0);
    add(g, new THREE.CylinderGeometry(0.018, 0.018, 0.004, 18), body, 0.03, 0.099, 0);
    return g;
  }
  function laptop() {
    const g = new THREE.Group(), shell = mat('#3A4047', { metalness: 0.5, roughness: 0.35 });
    add(g, new THREE.BoxGeometry(0.24, 0.01, 0.16), shell, 0, -0.06, 0.05);
    add(g, new THREE.BoxGeometry(0.2, 0.002, 0.09), mat('#23282D'), 0, -0.054, 0.04); // keyboard
    const lid = new THREE.Group(); lid.position.set(0, -0.055, -0.03); lid.rotation.x = -0.22; g.add(lid);
    add(lid, new THREE.BoxGeometry(0.24, 0.155, 0.008), shell, 0, 0.078, 0);
    const c = document.createElement('canvas'); c.width = 256; c.height = 160; const x = c.getContext('2d');
    x.fillStyle = '#0A0D0B'; x.fillRect(0, 0, 256, 160); x.font = '13px monospace';
    [['const', 'lab = trace()'], ['if', '(box.isBlack)'], ['  open', '(box)'], ['return', 'notes'], ['//', 'keep what holds']].forEach(([k, v], i) => {
      x.fillStyle = o.accent; x.fillText(k, 12, 26 + i * 26); x.fillStyle = '#E6E8EA'; x.fillText(v, 18 + x.measureText(k).width, 26 + i * 26);
    });
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    add(lid, new THREE.PlaneGeometry(0.22, 0.137), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), 0, 0.078, 0.0045);
    return g;
  }

  // each thing floats in its own spot around her (never through her), turning a little and bobbing a few
  // times, then settles and stays still
  const SPOTS = [
    { make: testTubeRack, x: -0.5, y: 1.45, yaw: 0.45, tilt: 0.12 },
    { make: sewingMachine, x: 0.5, y: 1.52, yaw: -0.55, tilt: 0.15 },
    { make: harness, x: -0.52, y: 1.07, yaw: 0.35, tilt: 0.1 },
    { make: laptop, x: 0.52, y: 1.05, yaw: -0.5, tilt: 0.3 },
  ];
  const ITEM_Z = 0.15;
  let spread = 1; // narrows the spots on tall, narrow frames so nothing leaves the picture
  const items = SPOTS.map((spot) => { const it = spot.make(); it.scale.setScalar(1.0); scene.add(it); return it; });
  const MOVE_FOR = 10, SETTLE = 3; // seconds of motion (about three bobs), the last SETTLE of them easing out
  function placeItems(t) {
    const u = Math.min(1, Math.max(0, (t - (MOVE_FOR - SETTLE)) / SETTLE));
    const m = 1 - u * u * (3 - 2 * u); // how much they still move: 1, easing smoothly to 0
    items.forEach((it, i) => {
      const s = SPOTS[i];
      it.position.set(s.x * spread, s.y + Math.sin(t * 1.9 + i * 1.7) * 0.025 * m, ITEM_Z);
      it.rotation.set(s.tilt + Math.sin(t * 1.1 + i) * 0.05 * m, s.yaw + Math.sin(t * 0.8 + i * 2) * 0.35 * m, Math.sin(t * 1.3 + i) * 0.05 * m);
    });
  }

  // ---------- photo ----------
  // a cut-out photo of her (background removed, transparent PNG/WebP) on a plane behind the floating things;
  // unlit, so it keeps the photo's own colours
  // tall enough that the bottom edge sits below the frame; nudged right so her face is near the middle
  const PHOTO_H = 0.88, PHOTO_X = 0.05, PHOTO_Y = 1.25;
  const photoMat = new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, depthWrite: false });
  const photo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), photoMat);
  photo.position.set(PHOTO_X, PHOTO_Y, 0); photo.renderOrder = -1; photo.visible = false; scene.add(photo);
  new THREE.TextureLoader().loadAsync(o.photoUrl).then((tex) => {
    if (destroyed) { tex.dispose(); return; }
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    photoMat.map = tex; photoMat.needsUpdate = true;
    photo.scale.set(PHOTO_H * (tex.image.width / tex.image.height), PHOTO_H, 1);
    photo.visible = true;
    if (!raf) renderer.render(scene, camera);
    o.onReady?.();
  }).catch((err) => { globalThis.console?.error('about scene: photo failed to load', err); if (!destroyed) o.onReady?.(); });

  function pose(t) {
    placeItems(t);
  }

  // ---------- loop: only while visible, and only until the things have settled ----------
  function resize() {
    const w = container.clientWidth || 1, h = container.clientHeight || 1;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    // the photo and all four things in view at any width
    const aspect = w / h;
    spread = Math.min(1, aspect / 1.78);
    camera.fov = aspect < 1.2 ? 40 : 30; camera.updateProjectionMatrix();
    camera.position.set(0, 1.33, aspect < 1.2 ? 2.05 : 1.75); camera.lookAt(target);
  }
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => { resize(); pose(elapsed); renderer.render(scene, camera); }) : null;
  if (ro) ro.observe(container);
  resize();
  // time counts only while the scene is on screen, so the motion isn't over before anyone sees it
  let raf = 0, visible = true, elapsed = o.reducedMotion ? MOVE_FOR : 0, last = 0;
  const settled = () => elapsed >= MOVE_FOR;
  function frame(now) {
    if (last) elapsed = Math.min(MOVE_FOR, elapsed + (now - last) / 1000);
    last = now;
    pose(elapsed);
    renderer.render(scene, camera);
    raf = visible && !settled() ? requestAnimationFrame(frame) : 0;
    if (!raf) last = 0;
  }
  const io = typeof IntersectionObserver === 'function' ? new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !raf && !settled()) raf = requestAnimationFrame(frame);
  }) : null;
  if (io) io.observe(container);
  raf = requestAnimationFrame(frame); // with reduced motion this draws the still, settled scene once

  return {
    destroy() {
      destroyed = true; cancelAnimationFrame(raf); if (ro) ro.disconnect(); if (io) io.disconnect();
      envTex.dispose(); pmrem.dispose(); photoMat.map?.dispose(); photoMat.dispose(); renderer.dispose(); container.innerHTML = '';
    },
  };
}
