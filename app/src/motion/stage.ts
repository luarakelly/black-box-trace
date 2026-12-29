import * as T from "three";

const PX = 100; // one unit is 100 pixels
const within = (v: number, most: number) => Math.max(-most, Math.min(most, v));

/**
 * Real shadows on the wall of the home page's hero: the table and the laptop have an invisible twin here, a lamp shines on them, and only the shadow is drawn, on a
 * canvas that is see-through everywhere else. The wall, its colours and the glow stay CSS (light.css), and the shadows at rest lie where the CSS ones do, so nobody
 * sees when this takes over. The lamp comes a little towards the mouse. It draws only while something moves. light.ts decides who gets it; `onEnd` is called when it
 * can't go on (a lost context, or a computer that is too slow), and the CSS shadows are back.
 */
export async function buildStage(hero: HTMLElement, onEnd: () => void) {
  const laptop = hero.querySelector<HTMLElement>(".pf-laptop")!;
  const glass = hero.querySelector<HTMLElement>(".pf-screen")!;
  const canvas = hero.querySelector<HTMLCanvasElement>(".craft")!; // it is in the page from the start, empty: React must find what it wrote
  // throws where there is no graphics card to do it
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, powerPreference: "low-power", failIfMajorPerformanceCaveat: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.VSMShadowMap;
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 40);
  camera.position.z = 20;

  // one triangle that is larger than the hero: where two would meet, a line shows in the shadows
  const whole = new T.BufferGeometry();
  whole.setAttribute("position", new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  whole.setAttribute("normal", new T.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1], 3));
  const wall = new T.Mesh(whole, new T.ShadowMaterial({ color: "#06100b", opacity: 0.36 }));
  wall.receiveShadow = true;
  const lamp = new T.DirectionalLight("#fff", 1); // far away: a shadow is as large as its thing, and only moves
  lamp.castShadow = true;
  lamp.shadow.mapSize.set(2048, 1024);
  lamp.shadow.radius = 10;
  lamp.shadow.blurSamples = 25;
  lamp.shadow.bias = -0.002;
  scene.add(wall, lamp, lamp.target);

  const unseen = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
  const [table, lid] = [0.75, 0.55].map((far) => {
    const twin = new T.Mesh(new T.BoxGeometry(1, 1, 0.05), unseen);
    twin.position.z = far; // how far from the wall: the further, the lower and softer the shadow
    twin.castShadow = true;
    scene.add(twin);
    return twin;
  });

  let w = 1;
  let h = 1;
  let quality = Math.min(devicePixelRatio, 1.5); // shadows are soft
  // where the lamp is, -1 to 1: it goes on from where the CSS light is now
  const css = (name: string) => Number(hero.style.getPropertyValue(name)) || 0;
  const look = { x: css("--light-x"), y: -css("--light-y"), tx: css("--light-x"), ty: -css("--light-y") };

  function measure() {
    const box = hero.getBoundingClientRect();
    w = box.width / PX;
    h = box.height / PX;
    renderer.setPixelRatio(quality);
    renderer.setSize(box.width, box.height, false);
    Object.assign(camera, { left: -w / 2, right: w / 2, top: h / 2, bottom: -h / 2 }).updateProjectionMatrix();
    wall.scale.set(w, h, 1);
    Object.assign(lamp.shadow.camera, { left: -w / 2 - 1, right: w / 2 + 1, top: h / 2 + 1, bottom: -h / 2 - 1, near: 0.5, far: 18 }).updateProjectionMatrix();
    const put = (twin: T.Mesh, left: number, top: number, right: number, bottom: number) => {
      twin.scale.set((right - left) / PX, (bottom - top) / PX, 1);
      twin.position.x = (left + right) / 2 / PX - w / 2;
      twin.position.y = h / 2 - (top + bottom) / 2 / PX;
    };
    const l = laptop.getBoundingClientRect();
    const g = glass.getBoundingClientRect();
    const y = l.top - box.top;
    put(table, w > 8.96 ? l.left - box.left + l.width * 0.08 : -300, y + l.height * 0.82 - 31, box.width + 90, y + l.height * 1.035);
    put(lid, g.left - box.left - g.width * 0.03, g.top - box.top - 8, g.right - box.left + g.width * 0.03, y + l.height * 0.8);
  }

  /** draws one picture; true while it still changes */
  function step(dt: number) {
    const soft = 1 - Math.exp(-dt * 3.8); // as fast as the CSS light
    look.x += (look.tx - look.x) * soft;
    look.y += (look.ty - look.y) * soft;
    // where the shadows go, for each unit that their thing is away from the wall
    lamp.position.set(look.x * 0.5, 0.42 + look.y * 0.12, 1).multiplyScalar(9);
    renderer.render(scene, camera);
    return Math.hypot(look.tx - look.x, look.ty - look.y) > 0.002;
  }

  const listening = new AbortController();
  const { signal } = listening;
  let frame = 0;
  /** back to the CSS light, and nothing of this is left behind */
  function end() {
    if (signal.aborted) return;
    listening.abort();
    cancelAnimationFrame(frame);
    resized.disconnect();
    hero.classList.remove("crafted");
    renderer.dispose();
    onEnd();
  }

  // --- it draws only while something moves, less finely where the computer is slow, and not at all where that doesn't help
  let last = 0;
  let until = 0;
  let slow = 0;
  let count = 0;
  let rested = true;
  const run = (now: number) => {
    const real = now - last;
    last = now;
    const moves = step(Math.max(0, Math.min(0.1, real / 1000)));
    if (rested) rested = false; // the first one after a rest says nothing about the speed
    else {
      slow += real;
      count++;
    }
    if (count >= 8 && (slow > 700 || count >= 40)) {
      const usual = slow / count;
      slow = count = 0;
      if (usual > 60 || (usual > 34 && quality <= 0.75)) return end();
      if (usual > 24 && quality > 0.75) {
        quality = Math.max(0.75, quality * 0.7);
        measure();
      }
    }
    frame = moves || now < until ? requestAnimationFrame(run) : 0;
  };
  /** something changed: draw for that long, and until it is still again */
  function wake(ms = 0) {
    until = Math.max(until, performance.now() + ms);
    if (frame || signal.aborted || document.hidden) return;
    last = performance.now();
    rested = true;
    frame = requestAnimationFrame(run);
  }
  const resized = new ResizeObserver(() => { measure(); wake(); });

  try {
    measure();
    await renderer.compileAsync(scene, camera);
    step(0);
    const gl = renderer.getContext();
    if (gl.getError() || gl.isContextLost()) throw new Error("WebGL can't draw it");
    // a processor that plays the graphics card is too slow, whatever it says about itself
    const card = String(gl.getParameter(gl.getExtension("WEBGL_debug_renderer_info")?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER));
    if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(card)) throw new Error("There is no graphics card");
  } catch (e) {
    renderer.dispose();
    throw e;
  }
  // the mouse can have moved while the shaders were made
  Object.assign(look, { x: css("--light-x"), y: -css("--light-y"), tx: css("--light-x"), ty: -css("--light-y") });
  step(0);
  hero.classList.add("crafted");

  resized.observe(hero);
  canvas.addEventListener("webglcontextlost", end, { signal });
  document.addEventListener("visibilitychange", () => { cancelAnimationFrame(frame); frame = 0; wake(); }, { signal });
  addEventListener("pointermove", (e) => {
    const box = hero.getBoundingClientRect();
    if (e.pointerType !== "mouse" || box.bottom < 0) return;
    look.tx = within((e.clientX / innerWidth) * 2 - 1, 1);
    look.ty = within(1 - (e.clientY / innerHeight) * 2, 1);
    wake();
  }, { passive: true, signal });
}
