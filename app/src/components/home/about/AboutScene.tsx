import { useEffect, useRef, useState } from "react";

import { ScenePoster } from "../../shell/scene-loading/ScenePoster";

type SceneHandle = { destroy(): void };

/**
 * The About scene (her photo, with the things she does floating around her). three.js and the photo load
 * only in the browser, once the section is near the viewport; until the photo is in, a still picture of
 * the settled scene shows, with a spinner.
 */
export default function AboutScene({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let handle: SceneHandle | undefined;
    let cancelled = false;
    Promise.all([
      import("three"),
      import("three/addons/environments/RoomEnvironment.js"),
      import("./about-scene.js"),
    ]).then(([THREE, { RoomEnvironment }, { mountAboutScene }]) => {
      if (cancelled) return;
      handle = mountAboutScene(THREE, { RoomEnvironment }, el, { onReady: () => setReady(true) });
    }).catch((err: unknown) => {
      globalThis.console?.error("about scene failed to start", err);
      if (!cancelled) setReady(true);
    });
    return () => {
      cancelled = true;
      handle?.destroy();
    };
  }, []);

  return (
    <div className="scene-shell">
      <div ref={ref} className={["about-scene", className].filter(Boolean).join(" ")} />
      <ScenePoster ready={ready} src="/about/poster.webp" />
    </div>
  );
}
