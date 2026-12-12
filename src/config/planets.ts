import { sitePath } from './paths';
export const planets = [
  { id: 'sun', name: 'Sun', section: 'home', label: 'Home', kind: 'G-type star', color: '#f0a963', map: 'sun', tilt: 7, spin: 0.045, size: 1.12, air: '#ff9749', atmosphere: 0.68, caption: 'The star at the heart of our solar system.' },
  { id: 'mercury', name: 'Mercury', section: 'research', label: 'Research', kind: 'Terrestrial planet', color: '#a9a29d', map: 'mercury', tilt: 0, spin: 0.022, size: 0.84, air: '#a59eab', atmosphere: 0, caption: 'The innermost planet, marked by impact craters.' },
  { id: 'venus', name: 'Venus', section: 'projects', label: 'Projects', kind: 'Terrestrial planet', color: '#d6a97a', map: 'venus_atmosphere', tilt: 177, spin: 0.018, size: 0.99, air: '#f1b382', atmosphere: 0.44, caption: 'A rocky world beneath a dense veil of clouds.' },
  { id: 'earth', name: 'Earth', section: 'blog', label: 'Blog', kind: 'Terrestrial planet', color: '#78a6eb', map: 'earth_daymap', tilt: 23.44, spin: 0.09, size: 1, air: '#579cff', atmosphere: 0.63, caption: 'An ocean world with a thin blue atmosphere.' },
  { id: 'mars', name: 'Mars', section: 'knowledge', label: 'Knowledge', kind: 'Terrestrial planet', color: '#ca7557', map: 'mars', tilt: 25, spin: 0.087, size: 0.92, air: '#ee8059', atmosphere: 0.21, caption: 'An iron-rich desert cut by deep canyons.' },
  { id: 'jupiter', name: 'Jupiter', section: 'resources', label: 'Resources', kind: 'Gas giant', color: '#d1a48e', map: 'jupiter', tilt: 3, spin: 0.13, size: 1.19, air: '#dca67c', atmosphere: 0.32, caption: 'The largest planet, wrapped in bands of clouds.' },
  { id: 'saturn', name: 'Saturn', section: 'lab', label: 'Lab', kind: 'Gas giant', color: '#d9b27f', map: 'saturn', tilt: 26.73, spin: 0.112, size: 0.87, air: '#dfb888', atmosphere: 0.32, caption: 'A pale gas giant encircled by bands of ice.' },
  { id: 'uranus', name: 'Uranus', section: 'moments', label: 'Moments', kind: 'Ice giant', color: '#99cdd2', map: 'uranus', tilt: 98, spin: 0.073, size: 1.03, air: '#9fefff', atmosphere: 0.57, caption: 'An ice giant that rotates on its side.' },
  { id: 'neptune', name: 'Neptune', section: 'about', label: 'About', kind: 'Ice giant', color: '#859ce8', map: 'neptune', tilt: 28.3, spin: 0.071, size: 1.04, air: '#678bfb', atmosphere: 0.58, caption: 'A distant ice giant with powerful winds.' },
] as const;

export type Planet = (typeof planets)[number];
export type Section = Planet['section'];
export const texturePath = (name: string) => sitePath(`/textures/${name}.jpg`);
