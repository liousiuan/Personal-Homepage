import { LinearMipmapLinearFilter, SRGBColorSpace, TextureLoader, type Texture } from 'three';
import { texturePath } from '../config/planets';

const loader = new TextureLoader();
const pending = new Map<string, Promise<Texture>>();

export function getPlanetTexture(name: string) {
  let request = pending.get(name);
  if (!request) {
    request = loader.loadAsync(texturePath(name)).then((texture) => {
      texture.colorSpace = SRGBColorSpace;
      texture.minFilter = LinearMipmapLinearFilter;
      texture.anisotropy = 4;
      return texture;
    }).catch((error: unknown) => {
      pending.delete(name);
      throw error;
    });
    pending.set(name, request);
  }
  return request;
}
