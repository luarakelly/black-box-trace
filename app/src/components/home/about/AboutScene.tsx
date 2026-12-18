import { useEffect, useRef } from "react";

type SceneHandle = { destroy(): void };

/**
 * The About scene (head and shoulders, things she does circling her). three.js and the model load only
 * in the browser, once the section is near the viewport.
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
      import("three/addons/loaders/GLTFLoader.js"),
      import("three/addons/libs/meshopt_decoder.module.js"),
      import("three/addons/environments/RoomEnvironment.js"),
      import("./about-scene.js"),
    ]).then(([THREE, { GLTFLoader }, { MeshoptDecoder }, { RoomEnvironment }, { mountAboutScene }]) => {
      if (cancelled) return;
      handle = mountAboutScene(THREE, { GLTFLoader, MeshoptDecoder, RoomEnvironment }, el);
    });
    return () => {
      cancelled = true;
      handle?.destroy();
    };
  }, []);

  return <div ref={ref} className={["about-scene", className].filter(Boolean).join(" ")} />;
}
