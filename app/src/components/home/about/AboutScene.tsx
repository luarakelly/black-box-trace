import { useEffect, useRef } from "react";

type SceneHandle = { destroy(): void };

/**
 * The About scene (her photo, with the things she does floating around her). three.js and the photo load
 * only in the browser, once the section is near the viewport.
 */
export default function AboutScene({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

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
      handle = mountAboutScene(THREE, { RoomEnvironment }, el);
    });
    return () => {
      cancelled = true;
      handle?.destroy();
    };
  }, []);

  return <div ref={ref} className={["about-scene", className].filter(Boolean).join(" ")} />;
}
