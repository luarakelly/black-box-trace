// Types for the plain-JS scene module (hero-scene.js).
export type HeroSceneOptions = {
  accent?: string;
  greeting?: string;
  prompt?: string;
  avatarUrl?: string;
  clipsUrl?: string;
  avatarHeight?: number;
  githubUser?: string;
  pinned?: import("./pinned").PinnedRepo[];
  reducedMotion?: boolean;
  autoplay?: boolean;
  preserveDrawingBuffer?: boolean;
};

export type HeroSceneHandle = {
  replay(): void;
  skip(): void;
  ready: Promise<void>;
  renderAt(t: number, cam?: [number, number, number], at?: [number, number, number]): void;
  destroy(): void;
};

export function mountHeroScene(
  THREE: typeof import("three"),
  addons: Record<string, unknown>,
  container: HTMLElement,
  options?: HeroSceneOptions,
): HeroSceneHandle;
