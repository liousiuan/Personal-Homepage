import { sitePath } from '../config/paths';
import { site } from '../config/site';
import { useExperience } from '../core/experienceStore';
import Icon from './Icon';

export function GalaxyHero({ warm }: { warm: () => void }) {
  const navigate = useExperience((state) => state.navigate);
  return (
    <div className="galaxy-hud">
      <div className="hero-copy">
        <p className="eyebrow hero-kicker"><span /> A PERSONAL ORBIT</p>
        <h1>{site.headline[0]}<br /><em>{site.headline[1]}</em></h1>
        <p className="hero-description">{site.description}</p>
        <div className="hero-actions">
          <a className="button button--main" href={sitePath('/?planet=sun')} onFocus={warm} onPointerEnter={warm}
            onClick={(event) => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              navigate('solar');
            }}>
            <Icon name="orbit" size={20} /> Enter solar system
          </a>
          <a className="button button--quiet" href={sitePath('/index/')}>Browse content</a>
        </div>
      </div>
      <div className="galaxy-caption" aria-hidden="true">
        <span className="caption-guide" />
        <div><b>MILKY WAY</b><span>BARRED SPIRAL GALAXY</span></div>
      </div>
    </div>
  );
}

export function GalaxyZoom() {
  const zoom = useExperience((state) => state.zoom);
  const setZoom = useExperience((state) => state.setZoom);
  const percent = zoom === 1 ? 100 : Math.min(99, Math.round(zoom * 100));
  return (
    <div className="zoom-control">
      <label htmlFor="galaxy-zoom">Zoom</label>
      <button type="button" className="icon-button" aria-label="Zoom out" onClick={() => setZoom(zoom - .14)} disabled={zoom <= 0}><Icon name="minus" size={15} /></button>
      <input id="galaxy-zoom" type="range" min="0" max="100" value={percent} onChange={(event) => setZoom(event.currentTarget.valueAsNumber / 100)} />
      <button type="button" className="icon-button" aria-label="Zoom in" onClick={() => setZoom(zoom + .14)}><Icon name="plus" size={15} /></button>
    </div>
  );
}
