import { sitePath } from '../config/paths';
import type { Planet } from '../config/planets';
import type { SectionPreview } from '../content/library';
import { useExperience } from '../core/experienceStore';
import Icon from './Icon';

export default function ContentPanel({ planet, section }: { planet: Planet; section: SectionPreview }) {
  const open = useExperience((state) => state.panelOpen);
  const setOpen = useExperience((state) => state.setPanelOpen);

  return (
    <aside className={`content-panel ${open ? 'is-open' : 'is-closed'}`} aria-label="Site content">
      <div className="panel-top">
        <p className="eyebrow"><span style={{ background: planet.color }} />{planet.name} / {planet.kind}</p>
        <button className="icon-button panel-toggle" aria-label={open ? 'Collapse content' : 'Expand content'} aria-expanded={open} aria-controls="planet-content" onClick={() => setOpen(!open)}>
          <Icon name="panel" size={18} />
        </button>
      </div>
      <div id="planet-content" hidden={!open} aria-live="polite">
        <div className="panel-body" key={section.id}>
          <h2>{section.title}</h2>
          <p className="panel-summary">{section.summary}</p>
          {section.entries.length > 0 ? (
            <ul className="panel-entries">
              {section.entries.map((entry) => <li key={entry.href}><a href={entry.href}>{entry.title}{entry.category && <small>{entry.category}</small>}</a></li>)}
            </ul>
          ) : <p className="panel-note">{section.empty}</p>}
          <a className="button button--quiet panel-link" href={sitePath(`/${planet.section}/`)}>View {section.title}</a>
        </div>
      </div>
    </aside>
  );
}
