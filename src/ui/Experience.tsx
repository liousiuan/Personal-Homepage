import { sitePath } from '../config/paths';
import { Component, lazy, Suspense, useEffect, useRef, type ReactNode } from 'react';
import { planets, texturePath } from '../config/planets';
import { site } from '../config/site';
import type { SectionPreview } from '../content/library';
import { useExperience } from '../core/experienceStore';
import { hasWebGL } from '../core/quality';
import { loadSolar, loadViewport } from '../core/loadScenes';
import { useSceneControls } from '../controls/sceneControls';
import { toggleMotionPreference, useMotionPreference } from '../controls/motionPreference';
import { GalaxyHero, GalaxyZoom } from './GalaxyHud';
import Icon from './Icon';
import ContentPanel from './ContentPanel';
import PlanetDial from './PlanetDial';

const Viewport = lazy(loadViewport);

class GraphicsBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() {
    const state = useExperience.getState();
    if (state.destination) state.arrive(state.destination);
    state.finish();
    state.setGraphics('fallback');
  }
  render() { return this.state.failed ? null : this.props.children; }
}

export default function Experience({ sections }: { sections: SectionPreview[] }) {
  const scene = useExperience((state) => state.scene);
  const destination = useExperience((state) => state.destination);
  const graphics = useExperience((state) => state.graphics);
  const reduced = useExperience((state) => state.reduced);
  const planet = planets[useExperience((state) => state.planet)] ?? planets[0];
  const navigate = useExperience((state) => state.navigate);
  const surface = useRef<HTMLDivElement>(null);
  const section = sections.find(({ id }) => id === planet.section);
  const solar = scene === 'solar';
  const fallback = graphics === 'fallback';
  const showGraphics = graphics === 'loading' || graphics === 'ready';

  useSceneControls(surface);
  useMotionPreference();

  useEffect(() => {
    const state = useExperience.getState();
    const requested = new URLSearchParams(location.search).get('planet');
    const index = planets.findIndex(({ id }) => id === requested);
    if (index >= 0) {
      state.setPlanet(index);
      state.navigate('solar', true);
    }
    state.setGraphics(hasWebGL() ? 'loading' : 'fallback');
  }, []);

  function warmSolar() {
    if (graphics === 'ready') void loadSolar().then((module) => module.warmSolar(planet)).catch(() => {});
  }

  return (
    <main className={`experience scene--${scene}`} data-scene={scene} data-graphics={graphics} data-transition={destination || undefined} data-reduced={reduced}>
      <div className="space-backdrop" aria-hidden="true">
        <div className="fallback-galaxy" />
        {solar && fallback && <div className="fallback-planet" style={{ backgroundImage: `radial-gradient(circle at 30% 30%, transparent 12%, #050711 85%), url("${texturePath(planet.map)}")` }} />}
      </div>
      {showGraphics && (
        <GraphicsBoundary><Suspense fallback={null}><Viewport /></Suspense></GraphicsBoundary>
      )}
      <div className="space-shading" aria-hidden="true" />
      <div className="scene-input" ref={surface} data-testid="scene-input" aria-hidden="true" />

      <header className="experience-header">
        <a className="brand" href={sitePath('/')} aria-label="Cosmic Portfolio, galaxy" onClick={(event) => {
          if (!solar || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          navigate('galaxy');
        }}>
          <Icon name="orbit" size={31} /><span>COSMIC<span className="brand-divider">/</span>PORTFOLIO</span>
        </a>
        <div className="scene-tabs" role="group" aria-label="Scene">
          <button type="button" aria-pressed={!solar} onClick={() => navigate('galaxy')}>Galaxy</button>
          <button type="button" aria-pressed={solar} onFocus={warmSolar} onPointerEnter={warmSolar} onClick={() => navigate('solar')}>Solar system</button>
        </div>
        <a className="header-link experience-index" href={sitePath('/index/')}><Icon name="grid" size={16} /> <span>Content index</span></a>
      </header>

      {solar ? (
        <>
          <h1 className="sr-only">Solar system</h1>
          <PlanetDial />
          {section && <ContentPanel planet={planet} section={section} />}
          <div className="planet-caption" aria-live="polite">
            <p className="eyebrow">{planet.kind}</p><strong>{planet.name}</strong>
            <span>{planet.caption}</span>
          </div>
        </>
      ) : <GalaxyHero warm={warmSolar} />}

      <footer className="experience-footer">
        <div className="input-hints">
          {solar ? (
            <>
              <button className="footer-button" type="button" onClick={() => navigate('galaxy')}><Icon name="orbit" size={19} /> Back to galaxy</button>
              {!fallback && <span className="pointer-hint">Left-drag to rotate planet</span>}
            </>
          ) : (
            <>
              <span className="pointer-hint"><Icon name="scroll" size={19} /> Scroll to zoom</span>
              <span className="touch-hint"><Icon name="touch" size={19} /> Pinch or swipe to zoom</span>
            </>
          )}
        </div>
        {!solar && <GalaxyZoom />}
        {solar && <p className="footer-planet">{planet.name} <span>/</span> {String(planets.indexOf(planet) + 1).padStart(2, '0')} of {String(planets.length).padStart(2, '0')}</p>}
        <div className="footer-settings">
          <a href={site.repository} className="footer-link">GitHub</a>
          <a href={sitePath('/credits/')} className="footer-link credits">Credits</a>
          <button className="icon-button motion-toggle" type="button" title="Reduce motion" aria-label="Reduce motion" aria-pressed={reduced} onClick={toggleMotionPreference}><Icon name="motion" size={18} /></button>
        </div>
      </footer>

      {graphics === 'loading' && <span className="graphics-status" role="status">Loading 3D scene</span>}
      {fallback && <span className="graphics-status" role="status">WebGL unavailable · 2D view</span>}
      <div className="flight-overlay" aria-hidden="true" />
    </main>
  );
}
