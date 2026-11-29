import { useRef, type CSSProperties } from 'react';
import { planets } from '../config/planets';
import { useExperience } from '../core/experienceStore';
import { usePlanetDial } from '../animations/usePlanetDial';

export default function PlanetDial() {
  const track = useRef<HTMLDivElement>(null);
  const dial = usePlanetDial(track);

  return (
    <nav className="dial" aria-label="Solar system">
      <p className="dial-title eyebrow">Select a planet</p>
      <div
        ref={track}
        className={`dial-track${dial.dragging ? ' is-dragging' : ''}`}
        role="group"
        aria-label="Planet navigation"
        onPointerDown={dial.down}
        onPointerMove={dial.move}
        onPointerUp={dial.end}
        onPointerCancel={dial.end}
        onLostPointerCapture={dial.end}
        onPointerLeave={dial.leave}
        onKeyDown={dial.key}
      >
        <div className="dial-arc" aria-hidden="true" />
        {planets.map((planet, index) => {
          const distance = index - dial.position;
          const active = index === dial.selected;
          const fade = Math.max(0, Math.min(1, 1 - (Math.abs(distance) - 2.8) * .58));
          const style = {
            '--horizontal': `${distance * 81}px`,
            '--dip': `${Math.min(10, Math.abs(distance) * 3)}px`,
            '--rise': `${Math.sin(distance * .19) * 350}px`,
            '--curve': `${Math.max(0, Math.cos(distance * .25)) * 48}px`,
            '--fade': fade,
            '--orb': planet.color,
          } as CSSProperties;
          return (
            <button key={planet.id} className="dial-item" style={style} type="button" tabIndex={active ? 0 : -1} aria-pressed={active}
              aria-label={`${planet.name} · ${planet.label}`}
              data-planet-index={index}
              data-offscreen={Math.abs(distance) > 3.45 || undefined}
              onClick={() => {
                if (!dial.ignoreClick.current) useExperience.getState().setPlanet(index);
                dial.ignoreClick.current = false;
              }}>
              <span className={`dial-orb dial-orb--${planet.id}`} />
              <span className="dial-item-label"><strong>{planet.name}</strong><small>{planet.label}</small></span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
