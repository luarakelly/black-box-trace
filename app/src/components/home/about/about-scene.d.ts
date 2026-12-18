// Types for the plain-JS scene module (about-scene.js).
export type AboutSceneOptions = {
  avatarUrl?: string;
  avatarHeight?: number;
  accent?: string;
  reducedMotion?: boolean;
};

export type AboutSceneHandle = { destroy(): void };

export function mountAboutScene(
  THREE: typeof import("three"),
  addons: {
    GLTFLoader: typeof import("three/addons/loaders/GLTFLoader.js").GLTFLoader;
    MeshoptDecoder: typeof import("three/addons/libs/meshopt_decoder.module.js").MeshoptDecoder;
    RoomEnvironment: typeof import("three/addons/environments/RoomEnvironment.js").RoomEnvironment;
  },
  container: HTMLElement,
  opts?: AboutSceneOptions,
): AboutSceneHandle;
