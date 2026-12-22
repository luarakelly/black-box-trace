/* global matchMedia, getComputedStyle, window, document, fetch, localStorage, ResizeObserver, requestAnimationFrame, cancelAnimationFrame */
// Black Box Trace: The Lab hero scene: Luara is already sitting at her desk, codes,
// and the camera stops behind her shoulder, close enough to read the terminal summary on her monitor;
// then she gets up and walks off, and the camera settles in front of the monitor to read it.
//
// The character is a rigged glTF model (public/hero/avatar.glb). It is animated in code by aiming
// its bones (walk cycle, wave, sitting, typing), so any Mixamo-rigged .glb can replace the model.
//
// Usage: mountHeroScene(THREE, addons, container, options) -> { replay, skip, destroy, renderAt, ready }
// addons: { GLTFLoader, MeshoptDecoder, RoomEnvironment, RoundedBoxGeometry } from three/addons.

export function mountHeroScene(THREE, addons, container, opts = {}) {
  const o = Object.assign({
    accent: '#33FF66',
    greeting: "Hi, I'm Luara Silva",
    prompt: 'luara@lab:~$',
    avatarUrl: '/hero/avatar.glb',
    avatarHeight: 1.62,
    shirtColor: '#9a6650', // brown, like the top in the About photo (a shade deeper, so it doesn't read as skin); the model's shirt texture is white, so this tints it
    githubUser: '',
    // Repos listed as milestones, in this order (names under githubUser). Their description,
    // language and last push are fetched live. If empty, the most recently pushed repos are shown.
    repos: [],
    reducedMotion: typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches,
  }, opts);

  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const lerp = (a, b, u) => a + (b - a) * u;
  const lerpAngle = (a, b, u) => { let d = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI; if (d < -Math.PI) d += Math.PI * 2; return a + d * u; };
  let destroyed = false;

  // ---------- DOM ----------
  if (getComputedStyle(container).position === 'static') container.style.position = 'relative';
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: !!o.preserveDrawingBuffer });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  Object.assign(renderer.domElement.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', display: 'block' });
  // a wide, shallow oval hung from the top edge (straight top, gently rounded bottom), crossed with a soft
  // fade at the left and right edges
  const fade = 'radial-gradient(ellipse 95% 100% at 50% 0%, #000 72%, transparent 100%), linear-gradient(to right, transparent, #000 14%, #000 86%, transparent)';
  Object.assign(renderer.domElement.style, { maskImage: fade, webkitMaskImage: fade, maskComposite: 'intersect', webkitMaskComposite: 'source-in' });
  renderer.domElement.setAttribute('aria-hidden', 'true');
  container.appendChild(renderer.domElement);

  const mono = "'Geist Mono Variable', ui-monospace, Menlo, monospace";
  const bubble = document.createElement('div');
  bubble.textContent = o.greeting;
  Object.assign(bubble.style, {
    position: 'absolute', left: '0', top: '0', padding: '10px 14px', borderRadius: '12px',
    background: 'var(--hs-bubble, #14171A)', border: `1.5px solid var(--hs-accent, ${o.accent})`, color: `var(--hs-accent, ${o.accent})`, font: `500 14px ${mono}`,
    whiteSpace: 'nowrap', pointerEvents: 'none', opacity: '0', transition: 'opacity .25s', zIndex: '2',
  });
  container.appendChild(bubble);

  const skipBtn = document.createElement('button');
  skipBtn.type = 'button';
  skipBtn.textContent = 'skip intro →';
  Object.assign(skipBtn.style, {
    position: 'absolute', right: '8px', bottom: '8px', minHeight: '44px', padding: '0 14px', borderRadius: '8px',
    background: 'transparent', border: '1px solid var(--hs-ctl, #3A4047)', color: 'var(--hs-soft, #9AA1A9)', font: `13px ${mono}`, cursor: 'pointer', zIndex: '3',
  });
  container.appendChild(skipBtn);

  // The summary is real HTML (sharp text, theme colours, working links) laid onto the monitor's screen:
  // it has the screen's proportions and placeCard() maps its corners onto the screen's projected corners.
  const CARD_W = 340, CARD_H = 213;
  const term = document.createElement('div');
  term.setAttribute('role', 'region');
  term.setAttribute('aria-label', 'Working summary');
  Object.assign(term.style, {
    position: 'absolute', left: '0', top: '0', width: CARD_W + 'px', height: CARD_H + 'px', transformOrigin: '0 0',
    display: 'flex', flexDirection: 'column', background: 'var(--hs-bg, #0A0D0B)', borderRadius: '3px', overflow: 'hidden',
    opacity: '0', visibility: 'hidden', transition: 'opacity .5s', zIndex: '4', color: 'var(--hs-fg, #D7DCE0)', font: `12px/1.5 ${mono}`,
  });
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const A = `var(--hs-accent, ${o.accent})`, dim = 'var(--hs-dim, #7C838B)';
  const row = (k, v) => `<div style="display:flex;column-gap:12px;white-space:nowrap"><span style="color:${dim};flex:none;width:96px">${esc(k)}</span><span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${v}</span></div>`;
  term.innerHTML = `
    <div style="display:flex;align-items:center;gap:6px;padding:4px 8px;border-bottom:1px solid var(--hs-line, #1E2226);color:${dim};font-size:10px">
      <span style="width:8px;height:8px;border-radius:50%;background:#ef4444"></span><span style="width:8px;height:8px;border-radius:50%;background:#eab308"></span><span style="width:8px;height:8px;border-radius:50%;background:#22c55e"></span>
      <span style="flex:1;text-align:center">status — black-box-trace</span>
      <button type="button" data-replay style="min-height:22px;padding:0 8px;border-radius:5px;background:transparent;border:1px solid var(--hs-ctl, #3A4047);color:var(--hs-soft, #C3C8CE);font:10px ${mono};cursor:pointer">↺ replay</button>
    </div>
    <div style="flex:1;overflow:hidden;padding:8px 12px">
      <div><span style="color:${A}">${esc(o.prompt)}</span> status --summary</div>
      <div style="color:${A};margin-top:6px">── metrics <span style="color:${dim}">(live · github${o.githubUser ? ' @' + esc(o.githubUser) : ''})</span></div>
      ${row('public repos', '<span data-m="repos">…</span>')}
      ${row('pushes · 30d', '<span data-m="pushes">…</span>')}
      ${row('last push', '<span data-m="last">…</span>')}
      <div style="color:${A};margin-top:6px">── milestones <span style="color:${dim}" data-ms-label>(featured repos)</span></div>
      <div data-ms><div style="color:${dim}">loading…</div></div>
    </div>`;
  container.appendChild(term);

  // live GitHub metrics and milestones (no invented numbers). Responses are cached for 15 minutes,
  // so reloading the page doesn't use up GitHub's 60 requests/hour limit for visitors.
  const getJson = (url) => {
    const key = 'bbt-gh:' + url;
    try { const c = JSON.parse(localStorage.getItem(key) || 'null'); if (c && Date.now() - c.at < 15 * 60e3) return Promise.resolve(c.data); } catch { /* no storage */ }
    return fetch(url).then((r) => { if (!r.ok) throw new Error('github ' + r.status); return r.json(); }).then((data) => {
      try { localStorage.setItem(key, JSON.stringify({ at: Date.now(), data })); } catch { /* full or blocked */ }
      return data;
    });
  };
  const setM = (k, v) => { const el = term.querySelector(`[data-m="${k}"]`); if (el) el.textContent = v; };
  const msBox = term.querySelector('[data-ms]');
  const day = (d) => (d ? new Date(d).toISOString().slice(0, 10) : '');
  function renderMilestones(list, label) {
    if (destroyed) return;
    if (label) term.querySelector('[data-ms-label]').textContent = label;
    if (!list.length) { msBox.innerHTML = `<div style="color:${dim}">— no repos found</div>`; return; }
    const recent = Date.now() - 30 * 864e5;
    msBox.innerHTML = list.map((r) => {
      const active = r.pushedAt && Date.parse(r.pushedAt) > recent;
      return `<div style="display:flex;gap:8px;white-space:nowrap"><span title="${active ? 'pushed in the last 30 days' : 'stable'}" style="color:${active ? 'var(--hs-warn, #E8B27D)' : A};min-width:26px">${active ? '[~]' : '[✓]'}</span>` +
        `<span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap"><a href="${esc(r.url)}" target="_blank" rel="noopener" style="color:var(--hs-strong, #ECEEF0);text-decoration:underline;text-decoration-color:var(--hs-ctl, #3A4047);text-underline-offset:3px">${esc(r.name)}</a>` +
        `${r.language ? ` <span style="color:${dim}">· ${esc(r.language)}</span>` : ''}` + // [~] already says it is recent
        `</span></div>`; // no description: the project cards below already say what each one is
    }).join('');
  }
  if (!o.githubUser) {
    ['repos', 'pushes', 'last'].forEach((k) => setM(k, '— set githubUser'));
    msBox.innerHTML = `<div style="color:${dim}">— set githubUser</div>`;
  } else {
    const u = encodeURIComponent(o.githubUser), api = 'https://api.github.com/users/' + u;
    getJson(api).then((d) => setM('repos', d.public_repos ?? '—')).catch(() => setM('repos', 'unavailable'));
    getJson(api + '/events/public?per_page=100').then((ev) => {
      const since = Date.now() - 30 * 864e5;
      const pushes = (Array.isArray(ev) ? ev : []).filter((e) => e.type === 'PushEvent');
      setM('pushes', pushes.filter((e) => Date.parse(e.created_at) > since).length);
      setM('last', pushes[0] ? day(pushes[0].created_at) + ' · ' + pushes[0].repo.name.split('/')[1] : '—');
    }).catch(() => { setM('pushes', 'unavailable'); setM('last', 'unavailable'); });
    const toMs = (r) => ({ name: r.name, description: r.description, url: r.html_url, language: r.language, pushedAt: r.pushed_at });
    if (o.repos.length) Promise.all(o.repos.map((name) => getJson('https://api.github.com/repos/' + u + '/' + encodeURIComponent(name)).catch(() => null)))
      .then((list) => { if (list.some(Boolean)) renderMilestones(list.filter(Boolean).map(toMs)); else msBox.innerHTML = `<div style="color:${dim}">— github unavailable, try again later</div>`; });
    else getJson(api + '/repos?sort=pushed&per_page=6&type=owner').then((repos) => {
      renderMilestones((Array.isArray(repos) ? repos : []).filter((r) => !r.fork).slice(0, 3).map(toMs), '(recent repos)');
    }).catch(() => { msBox.innerHTML = `<div style="color:${dim}">offline</div>`; });
  }

  // ---------- scene ----------
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.05, 50);
  const camStart = V(2.55, 1.9, 3.7), lookStart = V(0.3, 0.82, -0.2);
  const screenCenter = V(0, 1.13, -0.835);
  const SCREEN_W = 0.75, SCREEN_H = 0.47, SCREEN_Z = -0.844;
  const camEnd = V(0, 0, 0), lookEnd = V(0, 0, 0), camRead = V(0, 0, 0), lookRead = V(0, 0, 0);
  let camPath = null;
  // A view of the screen: the camera sits along view.dir from the screen, far enough that the screen spans
  // view.fill of the picture; view.look shifts the framing. Each pair is [wide view, tall phone view].
  // endView: behind her, over the right shoulder, with her seated in the picture.
  // readView: after she has left, more in front of the monitor so the summary is easy to read, desk in view.
  const endView = { dir: [[0.95, 0.28, 1], [0.5, 0.32, 1]], fill: [0.58, 0.84], look: [[-0.08, -0.21, 0.25], [0.12, -0.26, 0.3]] };
  const readView = { dir: [[0.32, 0.22, 1], [0.12, 0.22, 1]], fill: [0.58, 0.8], look: [[-0.08, -0.08, 0.1], [0, -0.2, 0.15]] };
  function viewOf(view, aspect, pos, at) {
    const wide = aspect >= 1 ? 0 : 1, fill = view.fill[wide], tanHalf = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const dist = Math.max(SCREEN_W / 2 / fill / (tanHalf * aspect), SCREEN_H / 2 / fill / tanHalf);
    pos.copy(V(...view.dir[wide]).normalize().multiplyScalar(dist)).add(screenCenter);
    at.copy(screenCenter).add(V(...view.look[wide]));
  }
  function placeEndCamera(aspect) {
    viewOf(endView, aspect, camEnd, lookEnd);
    viewOf(readView, aspect, camRead, lookRead);
    camPath = new THREE.CatmullRomCurve3([camStart, V(1.6, 2.0, 1.9), camStart.clone().lerp(camEnd, 0.7).add(V(0.2, 0.1, 0)), camEnd]);
  }

  // image-based lighting gives the skin, wood and metal real reflections
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new addons.RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.55;

  scene.add(new THREE.HemisphereLight(0xe8eef4, 0x262b31, 0.6));
  const sun = new THREE.DirectionalLight(0xfff3e6, 2.2);
  sun.position.set(2.5, 5, 3.2);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 0.5, far: 15 });
  sun.shadow.radius = 4; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
  scene.add(sun);
  const rim = new THREE.PointLight(new THREE.Color(o.accent), 5, 6, 2);
  rim.position.set(-1.6, 2.2, -1.4); scene.add(rim);
  const glow = new THREE.PointLight(new THREE.Color(o.accent), 1.4, 2.2, 2);
  glow.position.set(0, 1.15, -0.55); scene.add(glow);

  const mat = (color, extra = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: new THREE.Color(color), roughness: 0.62, metalness: 0.02 }, extra));
  const mesh = (geo, m, parent, x = 0, y = 0, z = 0) => { const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); me.castShadow = true; me.receiveShadow = true; (parent || scene).add(me); return me; };
  const box = (w, h, d, r = 0.006) => new addons.RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2));

  // floor platform
  const floor = mesh(new THREE.CylinderGeometry(2.3, 2.3, 0.08, 96), mat('#23282E', { roughness: 0.85 }), scene, 0.4, -0.04, 0.3); floor.castShadow = false;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.008, 6, 160), new THREE.MeshBasicMaterial({ color: new THREE.Color(o.accent), transparent: true, opacity: 0.35 }));
  ring.rotation.x = Math.PI / 2; ring.position.set(0.4, 0.001, 0.3); scene.add(ring);
  const rug = mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.012, 64), mat('#2C3138', { roughness: 1 }), scene, 0, 0.006, -0.25); rug.castShadow = false;

  // desk
  const wood = mat('#6B4F3A', { roughness: 0.55 }), metal = mat('#2B3036', { roughness: 0.35, metalness: 0.7 });
  mesh(box(1.5, 0.04, 0.72, 0.012), wood, scene, 0, 0.75, -0.72);
  for (const x of [-0.68, 0.68]) {
    mesh(box(0.05, 0.72, 0.05), metal, scene, x, 0.36, -0.42);
    mesh(box(0.05, 0.72, 0.05), metal, scene, x, 0.36, -1.02);
    mesh(box(0.05, 0.04, 0.64), metal, scene, x, 0.06, -0.72);
  }
  // monitor
  mesh(box(0.24, 0.015, 0.16), metal, scene, 0, 0.778, -0.92);
  mesh(box(0.05, 0.3, 0.025), metal, scene, 0, 0.93, -0.93);
  mesh(box(0.78, 0.5, 0.03, 0.012), mat('#0E1013', { roughness: 0.25, metalness: 0.3 }), scene, 0, 1.13, -0.86);
  const sc = document.createElement('canvas'); sc.width = 1024; sc.height = 642;
  const sctx = sc.getContext('2d');
  const screenTex = new THREE.CanvasTexture(sc); screenTex.colorSpace = THREE.SRGBColorSpace; screenTex.anisotropy = 4;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(SCREEN_W, SCREEN_H), new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false }));
  screen.position.set(0, 1.13, SCREEN_Z); scene.add(screen);
  // keyboard with key caps, mouse, mug, plant, lamp
  const kbM = mat('#2A2F35', { roughness: 0.5 }), capM = mat('#3A4047', { roughness: 0.45 });
  mesh(box(0.44, 0.018, 0.14, 0.006), kbM, scene, 0, 0.779, -0.5);
  const keyGeo = box(0.022, 0.01, 0.022, 0.003);
  const keys = new THREE.InstancedMesh(keyGeo, capM, 17 * 5);
  { const m4 = new THREE.Matrix4(); let i = 0; for (let r = 0; r < 5; r++) for (let c = 0; c < 17; c++) { m4.makeTranslation(-0.2 + c * 0.025, 0.792, -0.553 + r * 0.026); keys.setMatrixAt(i++, m4); } }
  keys.castShadow = keys.receiveShadow = true; scene.add(keys);
  const mouse = mesh(new THREE.SphereGeometry(1, 24, 16), kbM, scene, 0.33, 0.78, -0.5); mouse.scale.set(0.032, 0.016, 0.052);
  mesh(box(0.22, 0.003, 0.2, 0.0015), mat('#1A1D21', { roughness: 0.9 }), scene, 0.33, 0.771, -0.5).castShadow = false;
  const mug = mesh(new THREE.CylinderGeometry(0.042, 0.038, 0.1, 32), mat('#E9E6E1', { roughness: 0.25 }), scene, -0.5, 0.82, -0.58);
  mesh(new THREE.TorusGeometry(0.026, 0.007, 10, 24), mug.material, scene, -0.546, 0.825, -0.58).rotation.y = Math.PI / 2;
  mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.004, 32), mat('#3B2A20', { roughness: 0.2 }), scene, -0.5, 0.866, -0.58).castShadow = false;
  mesh(new THREE.CylinderGeometry(0.075, 0.06, 0.14, 32), mat('#B98468', { roughness: 0.8 }), scene, 0.58, 0.84, -0.9);
  // plant: a fan of leaves instead of blobs
  const leafM = mat('#2F6B45', { roughness: 0.6, side: THREE.DoubleSide });
  const leafGeo = new THREE.SphereGeometry(1, 12, 8); leafGeo.scale(0.022, 0.11, 0.006); leafGeo.translate(0, 0.1, 0);
  for (let i = 0; i < 11; i++) {
    const leaf = mesh(leafGeo, leafM, scene, 0.58, 0.9, -0.9);
    leaf.rotation.set(0.35 + (i % 3) * 0.18, i * 2.4, 0, 'YXZ');
  }
  // desk lamp
  mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.02, 32), metal, scene, -0.6, 0.78, -0.95);
  const lampArm = mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.45, 12), metal, scene, -0.6, 1.0, -0.95); lampArm.rotation.z = 0.15;
  const shade = mesh(new THREE.ConeGeometry(0.08, 0.1, 32, 1, true), mat('#E6E8EA', { side: THREE.DoubleSide, roughness: 0.4 }), scene, -0.55, 1.22, -0.9); shade.rotation.x = 0.5;
  const bulb = new THREE.PointLight(0xffd9a8, 0.6, 1.2, 2); bulb.position.set(-0.53, 1.16, -0.86); scene.add(bulb);

  // office chair (seat faces the desk, -z)
  const chairM = mat('#2E3439', { roughness: 0.7 });
  const chair = new THREE.Group(); chair.position.set(0, 0, 0.0); scene.add(chair);
  mesh(box(0.48, 0.07, 0.46, 0.03), chairM, chair, 0, 0.47, 0);
  mesh(box(0.46, 0.52, 0.06, 0.03), chairM, chair, 0, 0.82, 0.25).rotation.x = -0.1;
  mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.36, 16), metal, chair, 0, 0.25, 0);
  for (let i = 0; i < 5; i++) {
    const a = i * 1.2566, leg = mesh(box(0.03, 0.025, 0.3, 0.008), metal, chair, Math.sin(a) * 0.14, 0.05, Math.cos(a) * 0.14);
    leg.rotation.y = a;
    mesh(new THREE.SphereGeometry(0.022, 12, 8), mat('#15181B'), chair, Math.sin(a) * 0.28, 0.022, Math.cos(a) * 0.28);
  }

  // ---------- avatar (rigged glTF) ----------
  const root = new THREE.Group(); scene.add(root);
  const bones = {};
  // Mixamo rigs name bones mixamorig:Hips etc., Avaturn and others plain Hips: accept both
  const bone = (n) => bones['mixamorig' + n] || bones[n];
  let standHipsY = 0.9, loaded = false;

  function loadAvatar() {
    const loader = new addons.GLTFLoader();
    if (addons.MeshoptDecoder) loader.setMeshoptDecoder(addons.MeshoptDecoder);
    return loader.loadAsync(o.avatarUrl).then((gltf) => {
      if (destroyed) return;
      const model = gltf.scene;
      model.traverse((c) => {
        if (c.isBone) { bones[c.name.replace(/[:]/g, '')] = c; c.userData.rest = c.quaternion.clone(); }
        if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; c.frustumCulled = false; if (c.material) c.material.envMapIntensity = 0.9; }
        if (c.isMesh && c.material?.name === 'avaturn_look_1_material') c.material.color.set(o.shirtColor); // her shirt
      });
      // scale to a real height, feet on the floor
      const bb = new THREE.Box3().setFromObject(model);
      const s = o.avatarHeight / (bb.max.y - bb.min.y);
      model.scale.setScalar(s);
      model.position.y = -bb.min.y * s;
      root.add(model);
      root.updateMatrixWorld(true);
      // rigs without a head-top bone get one, so the head can be aimed
      if (!bone('HeadTop_End') && bone('Head')) {
        const head = bone('Head'), end = new THREE.Bone();
        head.add(end); end.position.copy(head.worldToLocal(head.getWorldPosition(V(0, 0, 0)).add(V(0, 0.2, 0))));
        end.userData.rest = end.quaternion.clone(); bones.HeadTop_End = end;
        root.updateMatrixWorld(true);
      }
      // center the hips over the root, so the root position is where she stands or sits
      const hipsAt = root.worldToLocal(bone('Hips').getWorldPosition(V(0, 0, 0)));
      model.position.x -= hipsAt.x; model.position.z -= hipsAt.z;
      root.updateMatrixWorld(true);
      standHipsY = hipsAt.y;
      loaded = true;
    });
  }

  // Point a bone at a direction given in the character's own space (+z forward, +x her left, +y up),
  // keeping its twist. w blends from the current (clip) pose to the target.
  const _a = V(0, 0, 0), _b = V(0, 0, 0), _cur = V(0, 0, 0), _want = V(0, 0, 0), _dir = V(0, 0, 0);
  const _q = new THREE.Quaternion(), _wq = new THREE.Quaternion(), _pq = new THREE.Quaternion(), _rq = new THREE.Quaternion(), _t = new THREE.Quaternion();
  function aim(name, child, x, y, z, w) {
    const b = bone(name), c = bone(child);
    if (!b || !c || w <= 0) return;
    b.getWorldPosition(_a); c.getWorldPosition(_b);
    _cur.subVectors(_b, _a).normalize();
    root.getWorldQuaternion(_rq);
    _want.copy(_dir.set(x, y, z)).normalize().applyQuaternion(_rq);
    _q.setFromUnitVectors(_cur, _want);
    b.getWorldQuaternion(_wq); b.parent.getWorldQuaternion(_pq);
    _t.copy(_pq).invert().multiply(_q).multiply(_wq);
    b.quaternion.slerp(_t, w);
    b.updateMatrixWorld(true);
  }

  // Roll a forearm around its length to turn the palm: the line across the knuckles (index to pinky) is
  // turned towards (x, y, z) in her own space. Palms down on the keys: left hand (1, -0.25, 0), right hand
  // (-1, -0.25, 0); right palm to the viewer while she faces them and waves: (-1, 0, 0).
  function rollPalm(side, x, y, z, w) {
    const fore = bone(side + 'ForeArm'), hand = bone(side + 'Hand'), index = bone(side + 'HandIndex1'), pinky = bone(side + 'HandPinky1');
    if (!fore || !hand || !index || !pinky || w <= 0) return;
    fore.getWorldPosition(_s); hand.getWorldPosition(_e); _d.subVectors(_e, _s).normalize();
    pinky.getWorldPosition(_h); index.getWorldPosition(_p); _h.sub(_p); _h.addScaledVector(_d, -_h.dot(_d)).normalize();
    root.getWorldQuaternion(_rq);
    _p.set(x, y, z).applyQuaternion(_rq); _p.addScaledVector(_d, -_p.dot(_d)).normalize();
    _q.setFromUnitVectors(_h, _p);
    fore.getWorldQuaternion(_wq); fore.parent.getWorldQuaternion(_pq);
    _t.copy(_pq).invert().multiply(_q).multiply(_wq);
    fore.quaternion.slerp(_t, w);
    fore.updateMatrixWorld(true);
  }

  // Put a wrist on a point in the room (two-bone IK), whatever the arm lengths of the model. pole is the
  // direction the elbow bends to, in the character's own space.
  const _s = V(0, 0, 0), _e = V(0, 0, 0), _h = V(0, 0, 0), _p = V(0, 0, 0), _d = V(0, 0, 0), _iq = new THREE.Quaternion();
  function reach(side, target, pole, w) {
    const arm = bone(side + 'Arm'), fore = bone(side + 'ForeArm'), hand = bone(side + 'Hand');
    if (!arm || !fore || !hand || w <= 0) return;
    arm.getWorldPosition(_s); fore.getWorldPosition(_e); hand.getWorldPosition(_h);
    const l1 = _s.distanceTo(_e), l2 = _e.distanceTo(_h);
    const dist = Math.max(Math.abs(l1 - l2) + 1e-3, Math.min(_s.distanceTo(target), (l1 + l2) * 0.999));
    _d.subVectors(target, _s).normalize();
    const along = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist), up = Math.sqrt(Math.max(0, l1 * l1 - along * along));
    root.getWorldQuaternion(_rq); _iq.copy(_rq).invert();
    _p.copy(pole).applyQuaternion(_rq); _p.addScaledVector(_d, -_p.dot(_d)).normalize();
    const elbow = _e.copy(_s).addScaledVector(_d, along).addScaledVector(_p, up).sub(_s).applyQuaternion(_iq);
    aim(side + 'Arm', side + 'ForeArm', elbow.x, elbow.y, elbow.z, w);
    fore.getWorldPosition(_e);
    const wrist = _h.copy(_s).addScaledVector(_d, dist).sub(_e).applyQuaternion(_iq);
    aim(side + 'ForeArm', side + 'Hand', wrist.x, wrist.y, wrist.z, w);
  }

  // ---------- monitor content ----------
  const code = [
    ['$ ', 'git pull origin main'],
    ['', 'Already up to date.'],
    ['$ ', 'pnpm dev'],
    ['', '  astro  ready'],
    ['$ ', 'git commit -m "feat: 3d hero scene"'],
    ['$ ', 'status --summary'],
  ];
  const totalChars = code.reduce((n, l) => n + l[1].length, 0);
  let lastDrawn = -1;
  function drawScreen(p) {
    const shown = Math.floor(p * totalChars);
    if (shown === lastDrawn) return; lastDrawn = shown;
    sctx.fillStyle = '#0A0D0B'; sctx.fillRect(0, 0, sc.width, sc.height);
    sctx.fillStyle = '#14181A'; sctx.fillRect(0, 0, sc.width, 44);
    ['#3A4047', '#3A4047', o.accent].forEach((c, i) => { sctx.fillStyle = c; sctx.beginPath(); sctx.arc(26 + i * 26, 22, 8, 0, 7); sctx.fill(); });
    sctx.font = '30px "Geist Mono", "JetBrains Mono", Menlo, monospace'; sctx.textBaseline = 'top';
    let left = shown, y = 70;
    for (const [pre, txt] of code) {
      if (left <= 0) break;
      const n = Math.min(left, txt.length); left -= txt.length;
      sctx.fillStyle = o.accent; sctx.fillText(pre, 30, y);
      sctx.fillStyle = pre ? '#E6E8EA' : '#8C949C'; sctx.fillText(txt.slice(0, n), 30 + sctx.measureText(pre).width, y);
      if (left <= 0) { sctx.fillStyle = o.accent; sctx.fillRect(30 + sctx.measureText(pre + txt.slice(0, n)).width + 4, y + 2, 16, 32); }
      y += 52;
    }
    screenTex.needsUpdate = true;
  }

  // ---------- timeline ----------
  const P0 = V(2.5, 0, -1.1), P1 = V(0.95, 0, 0.3), P2 = V(0.5, 0, -0.02), SEAT = V(0, 0, -0.04);
  const T = { walk1: 2.6, turn: 3.0, waveEnd: 4.9, walk2: 6.0, sit: 7.1, type: 9.6, cam0: 8.9, cam1: 11.2,
    rise0: 12.7, leave0: 13.6, leave1: 15.6, read0: 13.4, read1: 15.4, end: 15.8 };
  // the scene opens with her already in the chair, hands on the keys; the walk-in and wave are skipped
  const START = T.sit + 0.5;
  const KEYS_WRIST_Y = 0.83, KEYS_WRIST_Z = -0.42; // where her wrists rest while typing
  // getting up she steps to the left of the chair, then walks off to the left, away from the camera
  const ASIDE = V(-0.45, 0, 0.02), OUT = V(-2.9, 0, 0.6);
  const dirOut = Math.atan2(OUT.x - ASIDE.x, OUT.z - ASIDE.z);
  const SEAT_HIPS_Y = 0.6; // hip joint height when seated
  const faceCam = Math.atan2(camStart.x - P1.x, camStart.z - P1.z);
  const dir1 = Math.atan2(P1.x - P0.x, P1.z - P0.z), dir2 = Math.atan2(P2.x - P1.x, P2.z - P1.z);
  const tmp = V(0, 0, 0), look = V(0, 0, 0);

  function pose(t) {
    let px, pz, ry, walkW = 0, waveW = 0, sitW = 0, typeW = 0;
    const walk = (a, b, A0, A1, dir) => {
      const u = seg(t, a, b); px = lerp(A0.x, A1.x, u); pz = lerp(A0.z, A1.z, u); ry = dir;
      walkW = clamp(Math.min((b - t) * 3, (t - a) * 4 + 0.4));
    };
    if (t < T.walk1) walk(0, T.walk1, P0, P1, dir1);
    else if (t < T.waveEnd) {
      px = P1.x; pz = P1.z; ry = lerpAngle(dir1, faceCam, ease(seg(t, T.walk1, T.turn)));
      waveW = ease(seg(t, T.turn, T.turn + 0.45)) * (1 - ease(seg(t, T.waveEnd - 0.45, T.waveEnd)));
    } else if (t < T.walk2) {
      const u = seg(t, T.waveEnd, T.walk2); walk(T.waveEnd, T.walk2, P1, P2, dir2);
      ry = lerpAngle(faceCam, dir2, ease(u * 3));
    } else if (t < T.rise0) {
      const u = ease(seg(t, T.walk2, T.sit));
      px = lerp(P2.x, SEAT.x, u); pz = lerp(P2.z, SEAT.z, u); ry = lerpAngle(dir2, -Math.PI, u);
      sitW = u;
      typeW = ease(seg(t, T.sit - 0.2, T.sit + 0.5)) * (1 - ease(seg(t, T.rise0 - 0.5, T.rise0)));
    } else if (t < T.leave0) {
      // gets up, stepping to the side of the chair and turning to leave
      const u = ease(seg(t, T.rise0, T.leave0));
      px = lerp(SEAT.x, ASIDE.x, u); pz = lerp(SEAT.z, ASIDE.z, u); ry = lerpAngle(-Math.PI, dirOut, u);
      sitW = 1 - u;
    } else walk(T.leave0, T.leave1, ASIDE, OUT, dirOut);
    root.position.set(px, 0, pz); root.rotation.y = ry;
    root.visible = t < T.leave1;

    if (loaded) {
      // the model's bind pose is a T-pose: reset to it, then aim the bones layer by layer
      for (const k in bones) { const b = bones[k]; b.quaternion.copy(b.userData.rest); }
      const ph = t * Math.PI * 2 * 1.05, s = Math.sin(ph), c = Math.cos(ph);
      root.position.y = (SEAT_HIPS_Y - standHipsY) * sitW + Math.abs(c) * 0.018 * walkW;
      root.updateMatrixWorld(true);

      // standing: relaxed arms, a slow breath in the shoulders
      const breath = Math.sin(t * 1.6) * 0.02;
      aim('Spine', 'Spine1', 0, 1, 0.02, 1);
      aim('LeftArm', 'LeftForeArm', 0.14, -1, 0.03 + breath, 1); aim('RightArm', 'RightForeArm', -0.14, -1, 0.03 + breath, 1);
      aim('LeftForeArm', 'LeftHand', 0.04, -1, 0.16, 1); aim('RightForeArm', 'RightHand', -0.04, -1, 0.16, 1);
      aim('LeftHand', 'LeftHandMiddle1', 0.0, -1, 0.1, 1); aim('RightHand', 'RightHandMiddle1', 0.0, -1, 0.1, 1);

      // walk cycle: legs swing in opposition, knees bend in the swing phase, arms counter-swing
      if (walkW > 0) {
        const sw = 0.42;
        aim('LeftUpLeg', 'LeftLeg', 0.02, -1, sw * s, walkW); aim('RightUpLeg', 'RightLeg', -0.02, -1, -sw * s, walkW);
        aim('LeftLeg', 'LeftFoot', 0.01, -1, sw * s - 0.75 * Math.max(0, c), walkW);
        aim('RightLeg', 'RightFoot', -0.01, -1, -sw * s - 0.75 * Math.max(0, -c), walkW);
        aim('LeftFoot', 'LeftToeBase', 0, -0.35 - 0.3 * Math.max(0, c), 1, walkW); aim('RightFoot', 'RightToeBase', 0, -0.35 - 0.3 * Math.max(0, -c), 1, walkW);
        aim('LeftArm', 'LeftForeArm', 0.12, -1, -0.32 * s, walkW); aim('RightArm', 'RightForeArm', -0.12, -1, 0.32 * s, walkW);
        aim('LeftForeArm', 'LeftHand', 0.03, -1, 0.3 - 0.2 * s, walkW); aim('RightForeArm', 'RightHand', -0.03, -1, 0.3 + 0.2 * s, walkW);
      }

      // posed layers
      if (sitW > 0) {
        aim('Spine', 'Spine1', 0, 1, 0.16, sitW);
        aim('LeftUpLeg', 'LeftLeg', 0.08, -0.06, 1, sitW); aim('RightUpLeg', 'RightLeg', -0.08, -0.06, 1, sitW);
        aim('LeftLeg', 'LeftFoot', 0.02, -1, 0.18, sitW); aim('RightLeg', 'RightFoot', -0.02, -1, 0.18, sitW);
        aim('LeftFoot', 'LeftToeBase', 0, -0.35, 1, sitW); aim('RightFoot', 'RightToeBase', 0, -0.35, 1, sitW);
      }
      if (typeW > 0) {
        const tap = t > T.sit + 0.4 ? 1 : 0;
        // wrists just behind the keys (her left is the room's -x while she faces the desk), elbows down and out
        reach('Left', tmp.set(-0.1, KEYS_WRIST_Y + tap * Math.max(0, Math.sin(t * 22)) * 0.012, KEYS_WRIST_Z), V(0.7, -1, -0.3), typeW);
        reach('Right', tmp.set(0.1, KEYS_WRIST_Y + tap * Math.max(0, Math.sin(t * 22 + 1.7)) * 0.012, KEYS_WRIST_Z), V(-0.7, -1, -0.3), typeW);
        rollPalm('Left', 1, -0.25, 0, typeW); rollPalm('Right', -1, -0.25, 0, typeW);
        aim('LeftHand', 'LeftHandMiddle1', -0.05, -0.3 + tap * Math.sin(t * 22) * 0.2, 1, typeW);
        aim('RightHand', 'RightHandMiddle1', 0.05, -0.3 + tap * Math.sin(t * 22 + 1.7) * 0.2, 1, typeW);
        for (const side of ['Left', 'Right']) for (const fgr of ['Index', 'Middle', 'Ring', 'Pinky']) {
          aim(side + 'Hand' + fgr + '1', side + 'Hand' + fgr + '2', 0, -0.3, 1, typeW);
          aim(side + 'Hand' + fgr + '2', side + 'Hand' + fgr + '3', 0, -0.55, 1, typeW);
        }
        aim('Neck', 'Head', 0, 1, 0.12, typeW); aim('Head', 'HeadTop_End', 0, 1, 0.22, typeW);
      }
      if (waveW > 0) {
        const sway = Math.sin((t - T.turn) * 9);
        aim('RightArm', 'RightForeArm', -0.85, 0.35, 0.25, waveW);
        aim('RightForeArm', 'RightHand', -0.12 + sway * 0.35, 1, 0.2, waveW);
        rollPalm('Right', -1, 0, 0, waveW); // palm to the viewer
        aim('RightHand', 'RightHandMiddle1', -0.08 + sway * 0.25, 1, 0.12, waveW);
        aim('Head', 'HeadTop_End', -0.06, 1, 0.08, waveW);
      }
    }

    drawScreen(seg(t, T.sit + 0.3, T.type));
    const cu = ease(seg(t, T.cam0, T.cam1));
    camera.position.copy(camPath.getPointAt(cu));
    look.copy(lookStart).lerp(lookEnd, ease(seg(t, T.cam0, T.cam1)));
    // once she is up and leaving, settle in front of the monitor to read
    const ru = ease(seg(t, T.read0, T.read1));
    if (ru > 0) { camera.position.lerp(camRead, ru); look.lerp(lookRead, ru); }
    camera.lookAt(look);
    if (t >= T.cam1 - 0.6) placeCard();

    // bubble near the head while waving
    const showBubble = loaded && t > T.turn + 0.1 && t < T.waveEnd + 0.4;
    bubble.style.opacity = showBubble ? '1' : '0';
    if (showBubble) {
      camera.updateMatrixWorld(); bone('Head').getWorldPosition(tmp); tmp.y += 0.38; tmp.project(camera);
      const w = container.clientWidth, h = container.clientHeight;
      const bx = Math.max(4, Math.min(w - bubble.offsetWidth - 4, ((tmp.x + 1) / 2) * w - 20));
      bubble.style.transform = `translate(${bx}px, ${Math.max(4, ((1 - tmp.y) / 2) * h - 40)}px)`;
    }
  }

  // Map the card's corners onto the screen's corners as seen by the camera (a CSS homography), so the
  // card sits on the monitor at any size and angle.
  const corners = [V(-SCREEN_W / 2, SCREEN_H / 2, 0), V(SCREEN_W / 2, SCREEN_H / 2, 0), V(SCREEN_W / 2, -SCREEN_H / 2, 0), V(-SCREEN_W / 2, -SCREEN_H / 2, 0)];
  function placeCard() {
    camera.updateMatrixWorld(); screen.updateMatrixWorld();
    const w = container.clientWidth, h = container.clientHeight;
    const p = corners.map((c) => { tmp.copy(c).applyMatrix4(screen.matrixWorld).project(camera); return [((tmp.x + 1) / 2) * w, ((1 - tmp.y) / 2) * h]; });
    const src = [[0, 0], [CARD_W, 0], [CARD_W, CARD_H], [0, CARD_H]];
    // solve for the 8 unknowns of x' = (a x + b y + c) / (g x + h y + 1), y' = (d x + e y + f) / (g x + h y + 1)
    const M = [], r = [];
    for (let i = 0; i < 4; i++) {
      const [x, y] = src[i], [X, Y] = p[i];
      M.push([x, y, 1, 0, 0, 0, -x * X, -y * X]); r.push(X);
      M.push([0, 0, 0, x, y, 1, -x * Y, -y * Y]); r.push(Y);
    }
    for (let c = 0; c < 8; c++) {
      let piv = c; for (let k = c + 1; k < 8; k++) if (Math.abs(M[k][c]) > Math.abs(M[piv][c])) piv = k;
      [M[c], M[piv]] = [M[piv], M[c]]; [r[c], r[piv]] = [r[piv], r[c]];
      for (let k = 0; k < 8; k++) if (k !== c) { const q = M[k][c] / M[c][c]; for (let j = c; j < 8; j++) M[k][j] -= q * M[c][j]; r[k] -= q * r[c]; }
    }
    const [a, b, c, d, e, f, g, hh] = r.map((v, i) => v / M[i][i]);
    term.style.transform = `matrix3d(${a},${d},0,${g},${b},${e},0,${hh},0,0,1,0,${c},${f},0,1)`;
  }

  // ---------- loop ----------
  let start = 0, raf = 0, done = false, offset = 0;
  function resize() {
    const w = container.clientWidth || 1, h = container.clientHeight || 1;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    placeEndCamera(camera.aspect);
  }
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => { resize(); if (done) pose(T.end); if (done || !loaded) renderer.render(scene, camera); }) : null;
  if (ro) ro.observe(container);
  resize();
  function finish() {
    done = true; cancelAnimationFrame(raf); pose(T.end); renderer.render(scene, camera);
    bubble.style.opacity = '0'; skipBtn.style.display = 'none';
    term.style.visibility = 'visible'; term.style.opacity = '1';
  }
  function frame(now) {
    if (!start) start = now;
    const t = (now - start) / 1000 + offset;
    pose(t); renderer.render(scene, camera);
    if (t >= T.cam1 - 0.1 && term.style.visibility !== 'visible') { term.style.visibility = 'visible'; term.style.opacity = '1'; }
    if (t >= T.end) return finish();
    raf = requestAnimationFrame(frame);
  }
  function replay() {
    cancelAnimationFrame(raf); done = false; start = 0; offset = START; lastDrawn = -1;
    term.style.opacity = '0'; term.style.visibility = 'hidden'; skipBtn.style.display = '';
    if (o.reducedMotion) return finish();
    raf = requestAnimationFrame(frame);
  }
  skipBtn.addEventListener('click', finish);
  term.querySelector('[data-replay]').addEventListener('click', replay);

  // first frame: the empty desk while the model downloads
  pose(START); renderer.render(scene, camera);
  const ready = o.reducedMotion
    ? Promise.resolve(finish())
    : loadAvatar().then(() => { if (!destroyed && !done && o.autoplay !== false) replay(); })
      .catch((err) => { globalThis.console?.error('hero scene: avatar failed to load', err); if (!destroyed) finish(); }); // no model: go straight to the summary
  // the model is in (or failed, and the summary shows): the page can take its loading cover away
  ready.then(() => { if (!destroyed) o.onReady?.(); });

  return {
    replay, skip: finish, ready,
    startTime: START, // the frame the animation starts from: the loading picture shows it (scripts/scene-posters.mjs)
    tune(view) { Object.assign(endView, view); resize(); pose(done ? T.end : START); renderer.render(scene, camera); }, // for testing
    renderAt(t, cam, at) { pose(t); if (cam) { camera.position.set(...cam); camera.lookAt(...at); } renderer.render(scene, camera); }, // for testing
    destroy() {
      destroyed = true; cancelAnimationFrame(raf); if (ro) ro.disconnect();
      envTex.dispose(); pmrem.dispose(); renderer.dispose(); container.innerHTML = '';
    },
  };
}
