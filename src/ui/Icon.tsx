import type { ReactNode } from 'react';

const icons = {
  orbit: <><circle cx="12" cy="12" r="5.3" /><ellipse cx="12" cy="12" rx="10" ry="3.7" transform="rotate(-32 12 12)" /><circle cx="19.15" cy="6.4" r="1.45" fill="currentColor" stroke="none" /></>,
  grid: <><rect x="4.5" y="4.5" width="5" height="5" rx=".8" /><rect x="14.5" y="4.5" width="5" height="5" rx=".8" /><rect x="4.5" y="14.5" width="5" height="5" rx=".8" /><rect x="14.5" y="14.5" width="5" height="5" rx=".8" /></>,
  scroll: <><rect x="7" y="3.25" width="10" height="17.5" rx="5" /><path d="M12 7v4" /></>,
  drag: <><rect x="7" y="3.25" width="10" height="17.5" rx="5" /><path d="M12 3.5v7M7 10.5h10M14.75 6.6v1" /><path d="M4.5 13h-2m17 0h2" /></>,
  touch: <><path d="M9 12V6a1.5 1.5 0 0 1 3 0v5l5.4 1.1a2 2 0 0 1 1.6 2.2l-.6 4.3a2 2 0 0 1-2 1.7h-4.2a3 3 0 0 1-2.4-1.2l-4-5.2a1.5 1.5 0 0 1 2.1-2.1L9 13" /></>,
  motion: <><path d="M2 12h4l3-6 4 12 3-6h6" /></>,
  minus: <path d="M5 12h14" />,
  plus: <path d="M5 12h14M12 5v14" />,
  panel: <><rect x="3.5" y="5.5" width="17" height="13" rx="2" /><path d="M14 6v12.5" /></>,
  cross: <path d="m6 6 12 12M18 6 6 18" />,
  target: <><circle cx="12" cy="12" r="6.5" /><path d="M12 2v5m0 10v5M2 12h5m10 0h5" /></>,
  chevron: <path d="m8 10 4 4 4-4" />,
} satisfies Record<string, ReactNode>;

export default function Icon({ name, size = 20 }: { name: keyof typeof icons; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">{icons[name]}</svg>;
}
