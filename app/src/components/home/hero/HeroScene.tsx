import { useEffect, useRef, useState } from "react";

import { ScenePoster } from "../../shell/scene-loading/ScenePoster";

type Props = {
  githubUser?: string;
  /** repos shown as milestones in the terminal, in this order */
  repos?: string[];
  accent?: string;
  greeting?: string;
  className?: string;
};

type SceneHandle = { destroy(): void };

/**
 * The 3D hero. three.js and the model load only in the browser, after the page is interactive,
 * so the server renders just this terminal-sized placeholder (no layout shift, no WebGL on the server),
 * showing a still picture of the scene's first frame, with a spinner, until the model is in.
 */
export default function HeroScene({ githubUser = "", repos = [], accent = "#10b981", greeting, className }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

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
      import("three/addons/geometries/RoundedBoxGeometry.js"),
      import("./hero-scene.js"),
    ]).then(([THREE, { GLTFLoader }, { MeshoptDecoder }, { RoomEnvironment }, { RoundedBoxGeometry }, { mountHeroScene }]) => {
      if (cancelled) return;
      handle = mountHeroScene(
        THREE,
        { GLTFLoader, MeshoptDecoder, RoomEnvironment, RoundedBoxGeometry },
        el,
        { githubUser, repos, accent, ...(greeting ? { greeting } : {}), onReady: () => setReady(true) },
      );
      (el as HTMLDivElement & { __heroScene?: SceneHandle }).__heroScene = handle;
    }).catch((err: unknown) => {
      // three.js or WebGL unavailable: take the cover away rather than spin forever
      globalThis.console?.error("hero scene failed to start", err);
      if (!cancelled) setReady(true);
    });

    return () => {
      cancelled = true;
      handle?.destroy();
    };
    // repos is compared by content, so a new array with the same names doesn't remount the scene
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [githubUser, repos.join(","), accent, greeting]);

  return (
    <div className="scene-shell" style={{ width: "100%", maxWidth: 560, marginInline: "auto" }}>
      <div ref={ref} className={["hero-scene", className].filter(Boolean).join(" ")} data-hero-scene />
      <ScenePoster ready={ready} src="/hero/poster.webp" tallSrc="/hero/poster-tall.webp" />
    </div>
  );
}
