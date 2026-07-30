export const SITE = {
  name: 'Sameeksha Rai',
  role: 'AI Product Designer',
  tagline: 'Designing Intelligent AI Experiences That Feel Human.',
  email: 'rai.sameeksha99@gmail.com',
  url: 'https://sameeksha.design',
} as const

export const NAV_LINKS = [
  { label: 'Work', href: '#work' },
  { label: 'Process', href: '#process' },
  { label: 'Expertise', href: '#expertise' },
  { label: 'Experience', href: '#experience' },
  { label: 'Contact', href: '#contact' },
] as const

export const SOCIAL_LINKS = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/sameeksha-rai-9924031b4/', icon: 'linkedin' },
  { label: 'Behance', href: 'https://www.behance.net/sameeksharai2', icon: 'behance' },
  { label: 'GitHub', href: 'https://github.com/raisameeksha99-ctrl', icon: 'github' },
] as const

export const ANIMATION = {
  duration: {
    fast: 0.2,
    normal: 0.4,
    slow: 0.7,
  },
  ease: {
    spring: [0.175, 0.885, 0.32, 1.275] as const,
    smooth: [0.4, 0, 0.2, 1] as const,
    outExpo: [0.19, 1, 0.22, 1] as const,
  },
  stagger: 0.08,
} as const
