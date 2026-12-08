export const img = (file: string) => `${import.meta.env.BASE_URL}images/${file}`

export interface Project {
  name: string
  what: string
  stack: string[]
  live: string
  repo: string
  image: string
}

const gh = 'https://github.com/tygovansteenpaal/'
const pages = 'https://tygovansteenpaal.github.io/'

export const projects: Project[] = [
  { name: 'Velkaro GT-1', what: 'Fictional electric car brand with a live configurator', stack: ['React', 'TypeScript'], live: `${pages}velkaro-gt1/`, repo: `${gh}velkaro-gt1`, image: 'velkaro.jpg' },
  { name: 'Zilttij', what: 'Fictional beach festival with a line-up reel and a page per act', stack: ['Laravel', 'Blade'], live: `${pages}zilttij-festival/`, repo: `${gh}zilttij-festival`, image: 'zilttij.jpg' },
  { name: 'Sterrewad', what: 'Fictional planetarium: warp through a starfield past all eight planets in 3D', stack: ['Three.js', 'TypeScript'], live: `${pages}sterrewad-planetarium/`, repo: `${gh}sterrewad-planetarium`, image: 'sterrewad.jpg' },
  { name: 'Klinkvuist', what: 'Fictional boxing club with editorial type and a filterable timetable', stack: ['Vue', 'TypeScript'], live: `${pages}klinkvuist-boxing/`, repo: `${gh}klinkvuist-boxing`, image: 'klinkvuist.jpg' },
  { name: 'Wobblequill', what: 'Fictional indie game studio with floating 3D cards and stacked games', stack: ['Svelte', 'TypeScript'], live: `${pages}wobblequill-games/`, repo: `${gh}wobblequill-games`, image: 'wobblequill.jpg' },
  { name: 'Studio Sites', what: 'Overview of all five concept sites, filterable by technology', stack: ['HTML', 'CSS', 'JavaScript'], live: `${pages}studio-sites/`, repo: `${gh}studio-sites`, image: 'logo.jpg' },
]

export const tools = ['TypeScript', 'JavaScript', 'PHP', 'C++', 'Python', 'Three.js', 'Tailwind']

export const links = {
  github: 'https://github.com/tygovansteenpaal',
  linkedin: 'https://www.linkedin.com/in/tygo-van-steen-37715a3a9',
  repo: `${gh}portfolio`,
}
