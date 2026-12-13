import copy from '../content/site.json';

export const site = {
  name: 'Cosmic Portfolio',
  headline: [copy.headlineLead, copy.headlineAccent] as const,
  description: copy.description,
  language: 'en',
  repository: 'https://github.com/liousiuan/Personal-Homepage',
};

export const galaxyCamera = {
  fieldOfView: 42,
  distance: 19.4,
  inclination: 0.51,
  roll: -0.20,
};
