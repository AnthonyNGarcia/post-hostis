export interface Attribution {
  title: string
  creator: string
  source: string
  license: string
  modifications: string
}

export const attributions: Attribution[] = [
  {
    title: 'Post Hostis original environment artwork',
    creator: 'Post Hostis project',
    source: '/assets/ruins-dawn.svg',
    license: 'Original project artwork',
    modifications: 'Bundled as original SVG assets for the game menu and story scenes.',
  },
  {
    title: 'Original road, greenhouse, city, and shelter scenes',
    creator: 'Post Hostis project',
    source: '/assets/',
    license: 'Original project artwork',
    modifications: 'Includes road-at-night.svg, greenhouse.svg, city-rain.svg, and shelter-fire.svg.',
  },
  {
    title: 'Procedural ambient soundtrack',
    creator: 'Post Hostis project',
    source: 'Generated in browser with the Web Audio API',
    license: 'Original project audio',
    modifications: 'No downloaded music file; music is synthesized locally and responds to the sound setting.',
  },
]
