import { useEffect, useRef } from "react";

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
 * so the server renders just this terminal-sized placeholder (no layout shift, no WebGL on the server).
 */
export default function HeroScene({ githubUser = "", repos = [], accent = "#10b981", greeting, className }: Props) {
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
      import("three/addons/geometries/RoundedBoxGeometry.js"),
      import("./hero-scene.js"),
    ]).then(([THREE, { GLTFLoader }, { MeshoptDecoder }, { RoomEnvironment }, { RoundedBoxGeometry }, { mountHeroScene }]) => {
      if (cancelled) return;
      handle = mountHeroScene(
        THREE,
        { GLTFLoader, MeshoptDecoder, RoomEnvironment, RoundedBoxGeometry },
        el,
        { githubUser, repos, accent, ...(greeting ? { greeting } : {}) },
      );
      (el as HTMLDivElement & { __heroScene?: SceneHandle }).__heroScene = handle;
    });

    return () => {
      cancelled = true;
      handle?.destroy();
    };
    // repos is compared by content, so a new array with the same names doesn't remount the scene
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [githubUser, repos.join(","), accent, greeting]);

  return (
    <div
      ref={ref}
      className={["hero-scene", className].filter(Boolean).join(" ")}
      data-hero-scene
      style={{ width: "100%", maxWidth: 560, marginInline: "auto" }}
    />
  );
}
