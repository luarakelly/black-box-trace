/* global matchMedia, window, document, performance, ResizeObserver, IntersectionObserver, requestAnimationFrame, cancelAnimationFrame, setInterval, clearInterval */
// About scene: Luara (the hero's avatar, head and shoulders) looks around while the things she does
// circle her: a climbing set (rope, carabiner, shoes), a sewing machine, a laptop with code and a lab kit
// (white coat, safety goggles, gloves). Built in code from simple shapes, like the hero's desk.
//
// mountAboutScene(THREE, addons, container, opts) -> { destroy }
// addons: { GLTFLoader, MeshoptDecoder, RoomEnvironment }

export function mountAboutScene(THREE, addons, container, opts = {}) {
  const o = Object.assign({
    avatarUrl: '/hero/avatar.glb',
    avatarHeight: 1.62,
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
  const target = V(0, 1.36, 0);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new addons.RoomEnvironment(), 0.04).texture;
  scene.environment = envTex; scene.environmentIntensity = 0.6;
  scene.add(new THREE.HemisphereLight(0xe8eef4, 0x262b31, 0.7));
  const key = new THREE.DirectionalLight(0xfff3e6, 2.0); key.position.set(1.5, 3, 2.5); scene.add(key);
  const rim = new THREE.PointLight(new THREE.Color(o.accent), 4, 5, 2); rim.position.set(-1.2, 1.8, -1); scene.add(rim);

  // ---------- items ----------
  const mat = (color, extra = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: new THREE.Color(color), roughness: 0.55, metalness: 0.05 }, extra));
  const add = (parent, geo, m, x = 0, y = 0, z = 0) => { const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); parent.add(me); return me; };
  const extrude = (shape, depth) => new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2, curveSegments: 10 }).center();

  // a downturned climbing shoe, side profile extruded to its width, with a rubber toe and a strap
  function climbingShoe() {
    const p = new THREE.Shape();
    p.moveTo(-0.085, 0.0); p.quadraticCurveTo(-0.09, -0.025, -0.06, -0.028);
    p.quadraticCurveTo(0.03, -0.02, 0.085, -0.032);
    p.quadraticCurveTo(0.1, -0.02, 0.075, 0.0);
    p.quadraticCurveTo(0.03, 0.03, -0.04, 0.045); p.lineTo(-0.075, 0.045); p.quadraticCurveTo(-0.09, 0.03, -0.085, 0.0);
    const g = new THREE.Group();
    add(g, extrude(p, 0.03), mat('#3D7FD9', { roughness: 0.5 }));
    const rubber = mat('#1E2226', { roughness: 0.9 });
    add(g, new THREE.BoxGeometry(0.15, 0.008, 0.042), rubber, 0.005, -0.03, 0).rotation.z = -0.06;
    add(g, new THREE.SphereGeometry(0.024, 14, 10), rubber, 0.077, -0.018, 0).scale.set(1.1, 0.75, 0.95);
    add(g, new THREE.BoxGeometry(0.018, 0.05, 0.046), mat(o.accent), -0.01, 0.022, 0).rotation.z = -0.35;
    return g;
  }
  function climbing() {
    const g = new THREE.Group();
    for (const [x, z, ry] of [[0.07, 0.03, 0.2], [0.1, -0.035, -0.15]]) {
      const shoe = climbingShoe(); shoe.position.set(x, -0.075, z); shoe.rotation.y = ry; g.add(shoe);
    }
    const biner = add(g, new THREE.TorusGeometry(0.045, 0.008, 10, 32), mat('#F2B33D', { metalness: 0.7, roughness: 0.3 }), -0.05, 0.03, 0);
    biner.scale.set(0.75, 1.3, 1);
    const rope = mat('#E4572E', { roughness: 0.8 });
    for (let i = 0; i < 3; i++) { const r = add(g, new THREE.TorusGeometry(0.065, 0.011, 8, 40), rope, 0.04, -0.02 + i * 0.012, 0); r.rotation.x = Math.PI / 2 - 0.25; r.rotation.y = i * 0.25; }
    return g;
  }
  function sewingMachine() {
    const g = new THREE.Group(), body = mat('#EDE6DA', { roughness: 0.35 }), dark = mat('#2B3036');
    add(g, new THREE.BoxGeometry(0.22, 0.03, 0.09), body, 0, -0.07, 0);
    add(g, new THREE.BoxGeometry(0.05, 0.11, 0.07), body, 0.08, 0.0, 0);
    add(g, new THREE.BoxGeometry(0.2, 0.045, 0.07), body, 0.0, 0.07, 0);
    add(g, new THREE.BoxGeometry(0.045, 0.07, 0.06), body, -0.085, 0.035, 0);
    add(g, new THREE.CylinderGeometry(0.003, 0.003, 0.05, 8), dark, -0.085, -0.02, 0.01);
    const wheel = add(g, new THREE.CylinderGeometry(0.035, 0.035, 0.015, 24), mat(o.accent), 0.112, 0.05, 0); wheel.rotation.z = Math.PI / 2;
    add(g, new THREE.BoxGeometry(0.06, 0.012, 0.072), mat('#C0392B'), 0.0, 0.098, 0);
    return g;
  }
  function laptop() {
    const g = new THREE.Group(), shell = mat('#2B3036', { metalness: 0.5, roughness: 0.35 });
    add(g, new THREE.BoxGeometry(0.22, 0.01, 0.15), shell, 0, -0.06, 0.05);
    const lid = new THREE.Group(); lid.position.set(0, -0.055, -0.025); lid.rotation.x = -0.25; g.add(lid);
    add(lid, new THREE.BoxGeometry(0.22, 0.14, 0.008), shell, 0, 0.07, 0);
    const c = document.createElement('canvas'); c.width = 256; c.height = 160; const x = c.getContext('2d');
    x.fillStyle = '#0A0D0B'; x.fillRect(0, 0, 256, 160); x.font = '13px monospace';
    [['const', 'lab = trace()'], ['if', '(box.isBlack)'], ['  open', '(box)'], ['return', 'notes'], ['//', 'keep what holds']].forEach(([k, v], i) => {
      x.fillStyle = o.accent; x.fillText(k, 12, 26 + i * 26); x.fillStyle = '#E6E8EA'; x.fillText(v, 18 + x.measureText(k).width, 26 + i * 26);
    });
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    add(lid, new THREE.PlaneGeometry(0.2, 0.125), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), 0, 0.07, 0.0045);
    return g;
  }
  // the lab kit: the white coat with the goggles at its collar and the gloves in front
  function labKit() {
    const g = new THREE.Group();
    g.add(labCoat());
    const gg = goggles(); gg.scale.setScalar(0.75); gg.position.set(0.0, 0.1, 0.03); g.add(gg);
    const gl = gloves(); gl.scale.setScalar(0.8); gl.position.set(0.075, -0.075, 0.035); gl.rotation.z = -0.3; g.add(gl);
    return g;
  }
  function labCoat() {
    const s = new THREE.Shape();
    s.moveTo(-0.05, 0.13); s.lineTo(-0.11, 0.1); s.lineTo(-0.15, -0.03); s.lineTo(-0.12, -0.045); s.lineTo(-0.09, 0.04);
    s.lineTo(-0.085, -0.15); s.lineTo(0.085, -0.15); s.lineTo(0.09, 0.04); s.lineTo(0.12, -0.045); s.lineTo(0.15, -0.03);
    s.lineTo(0.11, 0.1); s.lineTo(0.05, 0.13); s.lineTo(0, 0.04); s.lineTo(-0.05, 0.13);
    const g = new THREE.Group();
    add(g, extrude(s, 0.012), mat('#F4F4F2', { roughness: 0.7 }));
    const seam = mat('#C9CDD1');
    add(g, new THREE.BoxGeometry(0.003, 0.18, 0.003), seam, 0.0, -0.06, 0.011);
    for (let i = 0; i < 3; i++) add(g, new THREE.SphereGeometry(0.006, 10, 8), seam, 0.012, 0.0 - i * 0.045, 0.012);
    add(g, new THREE.BoxGeometry(0.04, 0.003, 0.003), seam, -0.05, -0.06, 0.011);
    add(g, new THREE.CylinderGeometry(0.004, 0.004, 0.07, 8), mat('#2B3036', { metalness: 0.6 }), -0.05, -0.04, 0.012).rotation.z = 0.15; // pen
    return g;
  }
  function goggles() {
    const g = new THREE.Group(), frame = mat('#2F3B46'), lens = mat('#9FD3F0', { transparent: true, opacity: 0.55, roughness: 0.1, metalness: 0.1 });
    for (const sx of [-1, 1]) {
      add(g, new THREE.TorusGeometry(0.04, 0.009, 10, 28), frame, sx * 0.048, 0, 0);
      add(g, new THREE.CircleGeometry(0.04, 28), lens, sx * 0.048, 0, 0.002);
    }
    add(g, new THREE.BoxGeometry(0.02, 0.01, 0.01), frame, 0, 0.01, 0);
    const band = add(g, new THREE.TorusGeometry(0.1, 0.006, 6, 40, Math.PI), mat(o.accent), 0, 0, -0.05); band.rotation.set(Math.PI / 2, 0, 0);
    return g;
  }
  function gloves() {
    const s = new THREE.Shape();
    s.moveTo(-0.04, -0.09); s.lineTo(-0.045, 0.02);
    const finger = (x0, x1, top) => { s.lineTo(x0, top); s.quadraticCurveTo((x0 + x1) / 2, top + 0.02, x1, top); s.lineTo(x1, 0.025); };
    finger(-0.045, -0.025, 0.07); finger(-0.022, -0.002, 0.095); finger(0.001, 0.021, 0.09); finger(0.024, 0.042, 0.065);
    s.lineTo(0.045, -0.01); s.lineTo(0.075, 0.03); s.quadraticCurveTo(0.088, 0.02, 0.08, 0.005); s.lineTo(0.045, -0.05); s.lineTo(0.04, -0.09); s.lineTo(-0.04, -0.09);
    const g = new THREE.Group(), blue = mat('#4A90E2', { roughness: 0.35 });
    add(g, extrude(s, 0.018), blue, -0.025, 0, 0);
    const second = add(g, extrude(s, 0.018), blue, 0.03, -0.01, -0.025); second.rotation.z = -0.25;
    return g;
  }

  const items = [climbing(), sewingMachine(), laptop(), labKit()].map((it, i) => {
    it.userData.spin = (i % 2 ? 1 : -1) * (0.35 + 0.05 * i);
    it.userData.tilt = (i % 3 - 1) * 0.2;
    it.scale.setScalar(0.9);
    scene.add(it); return it;
  });
  // a tilted ring: low in front of her (below the face), high behind her
  const ORBIT_R = 0.62, ORBIT_DEPTH = 0.5, ORBIT_Y = 1.3;
  function placeItems(t) {
    items.forEach((it, i) => {
      const a = (i / items.length) * Math.PI * 2 + t * 0.28;
      it.position.set(Math.cos(a) * ORBIT_R, ORBIT_Y - Math.sin(a) * 0.2 + Math.sin(t * 0.9 + i) * 0.03, Math.sin(a) * ORBIT_DEPTH);
      it.rotation.set(it.userData.tilt, t * it.userData.spin + i, Math.sin(t * 0.6 + i) * 0.15);
    });
  }

  // ---------- avatar ----------
  const root = new THREE.Group(); scene.add(root);
  const bones = {};
  const bone = (n) => bones['mixamorig' + n] || bones[n];
  let loaded = false;
  const _a = V(0, 0, 0), _b = V(0, 0, 0), _cur = V(0, 0, 0), _want = V(0, 0, 0), _dir = V(0, 0, 0);
  const _q = new THREE.Quaternion(), _wq = new THREE.Quaternion(), _pq = new THREE.Quaternion(), _rq = new THREE.Quaternion(), _t = new THREE.Quaternion();
  // point a bone at a direction in her own space (+z forward, +x her left, +y up), blended by w
  function aim(name, child, x, y, z, w = 1) {
    const b = bone(name), c = bone(child);
    if (!b || !c) return;
    b.getWorldPosition(_a); c.getWorldPosition(_b);
    _cur.subVectors(_b, _a).normalize();
    root.getWorldQuaternion(_rq);
    _want.copy(_dir.set(x, y, z)).normalize().applyQuaternion(_rq);
    _q.setFromUnitVectors(_cur, _want);
    b.getWorldQuaternion(_wq); b.parent.getWorldQuaternion(_pq);
    b.quaternion.slerp(_t.copy(_pq).invert().multiply(_q).multiply(_wq), w);
    b.updateMatrixWorld(true);
  }
  // turn a bone around its own length (local y): how the neck and head turn sideways
  function twist(name, yaw) {
    const b = bone(name);
    if (!b) return;
    b.quaternion.multiply(_t.setFromAxisAngle(_dir.set(0, 1, 0), yaw));
    b.updateMatrixWorld(true);
  }

  new addons.GLTFLoader().setMeshoptDecoder(addons.MeshoptDecoder).loadAsync(o.avatarUrl).then((gltf) => {
    if (destroyed) return;
    const model = gltf.scene;
    model.traverse((c) => {
      if (c.isBone) { bones[c.name.replace(/[:]/g, '')] = c; c.userData.rest = c.quaternion.clone(); }
      if (c.isMesh) { c.frustumCulled = false; if (c.material) c.material.envMapIntensity = 0.9; }
    });
    const bb = new THREE.Box3().setFromObject(model);
    const s = o.avatarHeight / (bb.max.y - bb.min.y);
    model.scale.setScalar(s); model.position.y = -bb.min.y * s;
    root.add(model); root.updateMatrixWorld(true);
    const hips = root.worldToLocal(bone('Hips').getWorldPosition(V(0, 0, 0)));
    model.position.x -= hips.x; model.position.z -= hips.z;
    if (!bone('HeadTop_End') && bone('Head')) {
      const head = bone('Head'), end = new THREE.Bone();
      head.add(end); end.position.copy(head.worldToLocal(head.getWorldPosition(V(0, 0, 0)).add(V(0, 0.2, 0))));
      end.userData.rest = end.quaternion.clone(); bones.HeadTop_End = end;
    }
    root.updateMatrixWorld(true);
    loaded = true;
  }).catch((err) => { globalThis.console?.error('about scene: avatar failed to load', err); });

  function pose(t) {
    placeItems(t);
    if (!loaded) return;
    for (const k in bones) bones[k].quaternion.copy(bones[k].userData.rest);
    root.updateMatrixWorld(true);
    const breath = Math.sin(t * 1.6) * 0.02;
    aim('LeftArm', 'LeftForeArm', 0.16, -1, 0.04 + breath); aim('RightArm', 'RightForeArm', -0.16, -1, 0.04 + breath);
    aim('LeftForeArm', 'LeftHand', 0.05, -1, 0.18); aim('RightForeArm', 'RightHand', -0.05, -1, 0.18);
    // she looks around: up, down and to the sides, following the things around her
    const yaw = Math.sin(t * 0.45) * 0.55 + Math.sin(t * 1.1) * 0.08;
    const pitch = Math.sin(t * 0.33 + 1) * 0.22;
    aim('Head', 'HeadTop_End', 0, 1, -pitch);
    twist('Spine2', yaw * 0.2); twist('Neck', yaw * 0.35); twist('Head', yaw * 0.45);
  }

  // ---------- loop: only while visible ----------
  function resize() {
    const w = container.clientWidth || 1, h = container.clientHeight || 1;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    // keep head, shoulders and the orbit in view at any width
    camera.fov = w / h < 1.2 ? 38 : 30; camera.updateProjectionMatrix();
    camera.position.set(0, 1.44, w / h < 1.2 ? 2.2 : 1.95); camera.lookAt(target);
  }
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => { resize(); renderer.render(scene, camera); }) : null;
  if (ro) ro.observe(container);
  resize();
  let raf = 0, visible = true;
  const t0 = performance.now();
  function frame(now) {
    pose((now - t0) / 1000);
    renderer.render(scene, camera);
    raf = visible && !o.reducedMotion ? requestAnimationFrame(frame) : 0;
  }
  const io = typeof IntersectionObserver === 'function' ? new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !raf && !o.reducedMotion) raf = requestAnimationFrame(frame);
  }) : null;
  if (io) io.observe(container);
  raf = requestAnimationFrame(frame);
  // reduced motion: one still frame once the model is in
  if (o.reducedMotion) { const still = setInterval(() => { if (loaded || destroyed) { clearInterval(still); if (!destroyed) frame(t0 + 2000); } }, 200); }

  return {
    destroy() {
      destroyed = true; cancelAnimationFrame(raf); if (ro) ro.disconnect(); if (io) io.disconnect();
      envTex.dispose(); pmrem.dispose(); renderer.dispose(); container.innerHTML = '';
    },
  };
}
