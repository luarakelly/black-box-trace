// Types for the plain-JS scene module (hero-scene.js).
export type HeroSceneOptions = {
  accent?: string;
  greeting?: string;
  prompt?: string;
  avatarUrl?: string;
  clipsUrl?: string;
  avatarHeight?: number;
  shirtColor?: string;
  githubUser?: string;
  repos?: string[];
  reducedMotion?: boolean;
  autoplay?: boolean;
  preserveDrawingBuffer?: boolean;
  /** called once the model is in (or failed to load): the scene is worth looking at */
  onReady?: () => void;
};

export type HeroSceneHandle = {
  replay(): void;
  skip(): void;
  ready: Promise<void>;
  /** the animation time it starts from (the avatar sitting at the desk) */
  startTime: number;
  renderAt(t: number, cam?: [number, number, number], at?: [number, number, number]): void;
  destroy(): void;
};

export function mountHeroScene(
  THREE: typeof import("three"),
  addons: Record<string, unknown>,
  container: HTMLElement,
  options?: HeroSceneOptions,
): HeroSceneHandle;
