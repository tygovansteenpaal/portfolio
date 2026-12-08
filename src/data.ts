export const base = import.meta.env.BASE_URL
export const img = (file: string) => `${base}images/${file}`

export interface Project {
  slug: string
  name: string
  what: string
  stack: string[]
  live: string
  repo: string
  image: string
  logo: string
}

const gh = 'https://github.com/tygovansteenpaal/'
const pages = 'https://tygovansteenpaal.github.io/'

export const projects: Project[] = [
  { slug: 'velkaro', name: 'Velkaro GT-1', what: 'Fictional electric car brand with a live configurator', stack: ['React', 'TypeScript'], live: `${pages}velkaro-gt1/`, repo: `${gh}velkaro-gt1`, image: 'velkaro.jpg', logo: 'logos/vk-logo.jpg' },
  { slug: 'zilttij', name: 'Zilttij', what: 'Fictional beach festival with a line-up reel and a page per act', stack: ['Laravel', 'Blade'], live: `${pages}zilttij-festival/`, repo: `${gh}zilttij-festival`, image: 'zilttij.jpg', logo: 'logos/zt-logo.jpg' },
  { slug: 'sterrewad', name: 'Sterrewad', what: 'Fictional planetarium: warp through a starfield past all eight planets in 3D', stack: ['Three.js', 'TypeScript'], live: `${pages}sterrewad-planetarium/`, repo: `${gh}sterrewad-planetarium`, image: 'sterrewad.jpg', logo: 'logos/sw-logo.jpg' },
  { slug: 'klinkvuist', name: 'Klinkvuist', what: 'Fictional boxing club with editorial type and a filterable timetable', stack: ['Vue', 'TypeScript'], live: `${pages}klinkvuist-boxing/`, repo: `${gh}klinkvuist-boxing`, image: 'klinkvuist.jpg', logo: 'logos/kv-logo.jpg' },
  { slug: 'wobblequill', name: 'Wobblequill', what: 'Fictional indie game studio with floating 3D cards and stacked games', stack: ['Svelte', 'TypeScript'], live: `${pages}wobblequill-games/`, repo: `${gh}wobblequill-games`, image: 'wobblequill.jpg', logo: 'logos/wq-logo.jpg' },
  { slug: 'studio-sites', name: 'Studio Sites', what: 'Overview of all five concept sites, filterable by technology', stack: ['HTML', 'CSS', 'JavaScript'], live: `${pages}studio-sites/`, repo: `${gh}studio-sites`, image: 'logo.jpg', logo: 'logos/ss-logo.jpg' },
]

/** Languages and tools from the GitHub profile */
export const tools = ['TypeScript', 'JavaScript', 'PHP', 'C++', 'Python', 'Three.js', 'Tailwind']

/** Everything on the Stack page: the toolbox plus the frameworks the projects use */
export const stackItems = [...new Set([...projects.flatMap((p) => p.stack), ...tools])]

export const usedIn = (tech: string) => projects.filter((p) => p.stack.includes(tech))

export const links = {
  github: 'https://github.com/tygovansteenpaal',
  linkedin: 'https://www.linkedin.com/in/tygo-van-steenpaal-37715a3a9/',
  repo: `${gh}portfolio`,
}
