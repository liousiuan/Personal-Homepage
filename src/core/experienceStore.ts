import { create } from 'zustand';
import { galaxyCamera } from '../config/site';
import { planets } from '../config/planets';

export type SceneName = 'galaxy' | 'solar';
export type GraphicsStatus = 'checking' | 'loading' | 'ready' | 'fallback';

type ExperienceState = {
  scene: SceneName;
  destination: SceneName | null;
  graphics: GraphicsStatus;
  zoom: number;
  planet: number;
  panelOpen: boolean;
  reduced: boolean;
  setGraphics: (value: GraphicsStatus) => void;
  setReduced: (value: boolean) => void;
  setZoom: (value: number) => void;
  setPlanet: (index: number) => void;
  setPanelOpen: (open: boolean) => void;
  navigate: (scene: SceneName, immediate?: boolean) => void;
  arrive: (scene: SceneName) => void;
  finish: () => void;
};

export const useExperience = create<ExperienceState>((set, get) => ({
  scene: 'galaxy',
  destination: null,
  graphics: 'checking',
  zoom: 0,
  planet: 0,
  panelOpen: true,
  reduced: false,
  setGraphics: (graphics) => set({ graphics }),
  setReduced: (reduced) => set({ reduced }),
  setZoom: (value) => {
    if (get().scene !== 'galaxy' || get().destination) return;
    const zoom = Math.max(0, Math.min(1, value));
    set({ zoom });
    if (zoom >= galaxyCamera.entrance) get().navigate('solar');
  },
  setPlanet: (planet) => set({ planet: Math.max(0, Math.min(planets.length - 1, Math.round(planet))) }),
  setPanelOpen: (panelOpen) => set({ panelOpen }),
  navigate: (scene, immediate = false) => {
    const current = get();
    if (current.scene === scene || current.destination) return;
    if (immediate || current.reduced || current.graphics !== 'ready') {
      set({ scene, destination: null, zoom: scene === 'galaxy' ? 0.46 : current.zoom });
    } else {
      set({ destination: scene });
    }
  },
  arrive: (scene) => set({ scene, zoom: scene === 'galaxy' ? 0.46 : get().zoom }),
  finish: () => set({ destination: null }),
}));

export const viewMotion = { azimuth: 0, inclination: 0, momentum: 0, flight: 0, streaks: 0 };
