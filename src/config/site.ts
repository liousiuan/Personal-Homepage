import copy from '../content/site.json';

export const site = {
  name: 'Cosmic Portfolio',
  headline: [copy.headlineLead, copy.headlineAccent] as const,
  description: copy.description,
  language: 'en',
};

export const galaxyCamera = {
  fieldOfView: 42,
  entrance: 0.96,
  distance: 19.4,
  closeDistance: 6.1,
  inclination: 0.51,
  roll: -0.20,
};
