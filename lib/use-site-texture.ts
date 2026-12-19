import { useLoader } from "@react-three/fiber";
import { TextureLoader } from "three";

// three asks for every image in CORS mode, which the browser keeps apart from
// the same file used as a CSS background, so it would be fetched twice. These
// files are all ours, so ask for them the way CSS does and share one download.
const likeCss = (loader: TextureLoader) => {
  (loader as { crossOrigin?: string }).crossOrigin = undefined;
};

// Loads textures from this site (suspends until they are ready).
export function useSiteTexture<T extends string | string[]>(url: T) {
  return useLoader(TextureLoader, url, likeCss);
}
