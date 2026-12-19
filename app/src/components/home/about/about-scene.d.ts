// Types for the plain-JS scene module (about-scene.js).
export type AboutSceneOptions = {
  photoUrl?: string;
  accent?: string;
  reducedMotion?: boolean;
};

export type AboutSceneHandle = { destroy(): void };

export function mountAboutScene(
  THREE: typeof import("three"),
  addons: {
    RoomEnvironment: typeof import("three/addons/environments/RoomEnvironment.js").RoomEnvironment;
  },
  container: HTMLElement,
  opts?: AboutSceneOptions,
): AboutSceneHandle;
