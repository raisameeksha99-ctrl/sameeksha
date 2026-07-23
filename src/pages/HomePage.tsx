import { useEffect, useState, Fragment } from 'react'
import { motion, AnimatePresence, type Variants } from 'framer-motion'
import { Link } from 'react-router-dom'
import { RootLayout } from '@/components/layout'
import { Container, Section, Heading, Text, Button, Magnetic } from '@/components'
import { fadeUp, staggerContainer, defaultViewport } from '@/lib/animations'
import { SITE } from '@/constants'
import { getAllCaseStudies } from '@/lib/case-studies'
import type { CaseStudyMetadata } from '@/types/case-study'
import { AuroraBackground } from '@/components/ui/aurora-background'
import heroImg from '@/assets/hero.png'
import { cn } from '@/lib/utils'
import { Search, Sparkles, Layers, RefreshCw, Send, Brain, Palette, Zap, Video, ClipboardList, Briefcase, Calendar } from 'lucide-react'
import { RadiologyPrototype } from '@/components/case-study/RadiologyPrototype'

const SKILLS = [
  'AI Product Design',
  'Prompt Engineering',
  'AI Workflows',
  'Automation',
  'UX Strategy',
  'Rapid Prototyping',
]

const chipContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.1
    }
  }
}

const chipItemVariants: Variants = {
  hidden: { opacity: 0, y: 10, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: 'spring',
      stiffness: 100,
      damping: 15
    }
  }
}

const PROCESS_STEPS = [
  {
    number: '01',
    title: 'Discover',
    description: 'Understand business goals, users, and pain points through research and stakeholder discussions.',
    icon: Search,
  },
  {
    number: '02',
    title: 'Explore with AI',
    description: 'Use AI to generate ideas, compare solutions, organize research, and accelerate creative exploration.',
    icon: Sparkles,
    badges: ['ChatGPT', 'Gemini', 'Claude', 'Perplexity'],
  },
  {
    number: '03',
    title: 'Design & Prototype',
    description: 'Transform ideas into wireframes, user flows, high-fidelity interfaces, and interactive prototypes.',
    icon: Layers,
    badges: ['Figma', 'FigJam', 'Cursor', 'Lovable'],
  },
  {
    number: '04',
    title: 'Iterate & Validate',
    description: 'Improve designs using feedback, usability testing, and AI-assisted iterations before finalizing the solution.',
    icon: RefreshCw,
  },
  {
    number: '05',
    title: 'Deliver',
    description: 'Prepare production-ready designs, design systems, documentation, and assets for seamless developer handoff.',
    icon: Send,
  },
]

const CORE_EXPERTISE = [
  {
    title: 'AI & Research',
    description: 'Leveraging AI to accelerate research, ideation, prompt engineering, knowledge synthesis, and problem-solving.',
    icon: Brain,
    tools: ['ChatGPT', 'Claude', 'Gemini', 'Perplexity', 'NotebookLM'],
  },
  {
    title: 'Experience Design',
    description: 'Designing intuitive digital experiences through user research, information architecture, wireframing, prototyping, design systems, and high-fidelity interfaces.',
    icon: Palette,
    tools: ['Figma', 'FigJam', 'Adobe Photoshop', 'Adobe Illustrator', 'Adobe XD'],
  },
  {
    title: 'AI Product Development',
    description: 'Building functional digital products through prompt-driven development using AI-powered platforms. I focus on product strategy, user experience, feature planning, testing, and iterative refinement while AI agents assist with implementation and code generation.',
    icon: Zap,
    tools: ['Cursor', 'Lovable', 'Bolt.new', 'v0', 'Firebase Studio'],
  },
  {
    title: 'AI Content Creation',
    description: 'Creating AI-generated visuals, videos, concepts, marketing assets, and storytelling experiences.',
    icon: Video,
    tools: ['Veo', 'Runway', 'Midjourney', 'Kling', 'ElevenLabs'],
  },
  {
    title: 'Collaboration & Workflow',
    description: 'Managing projects, documenting ideas, collaborating with teams, and organizing product workflows efficiently.',
    icon: ClipboardList,
    tools: ['Notion', 'Jira', 'Trello', 'Slack', 'Google Workspace'],
  },
]

const PROFESSIONAL_EXPERIENCE = [
  {
    role: 'Associate Product Designer',
    company: 'IQ Line',
    duration: 'May 2025 – Present',
    description: 'Working on SaaS products by combining product thinking, UX design, and AI-assisted workflows to create efficient digital experiences.',
    contributions: [
      'Designed intuitive SaaS product experiences from concept to implementation.',
      'Collaborated closely with developers and product managers throughout the product lifecycle.',
      'Used Cursor to assist in frontend component creation and streamline design implementation.',
      'Accelerated research, wireframing, and design iterations using AI-powered workflows.',
      'Improved design efficiency through rapid prototyping and AI-assisted exploration.'
    ],
    tools: ['Cursor', 'Figma', 'ChatGPT', 'Claude', 'Gemini']
  },
  {
    role: 'UI/UX Designer',
    company: 'FileSure',
    duration: 'July 2024 – January 2025',
    description: 'Designed user-focused web experiences with emphasis on usability and conversion.',
    contributions: [
      'Designed responsive landing pages.',
      'Created intuitive dashboards and user interfaces.',
      'Improved usability through continuous iteration based on user feedback.',
      'Collaborated across teams to refine digital experiences.'
    ],
    tools: ['Figma', 'FigJam', 'Photoshop']
  },
  {
    role: 'UI/UX Design Intern',
    company: 'Zidio Development',
    duration: 'July 2024 – October 2024',
    description: 'Contributed to digital platforms by designing intuitive user experiences for web applications.',
    contributions: [
      'Designed job search and application experiences.',
      'Created user interfaces for an education platform.',
      'Produced wireframes, prototypes, and high-fidelity designs.',
      'Applied user-centered design principles throughout the project.'
    ],
    tools: ['Figma', 'FigJam']
  },
  {
    role: 'UI/UX Designer (Freelance)',
    company: 'Online Exam Website',
    duration: 'Freelance Project',
    description: 'Designed a mobile-first exam practice platform while integrating AI into the design workflow.',
    contributions: [
      'Designed the complete mobile application.',
      'Applied AI-assisted workflows for user journey optimization.',
      'Refined interface copy and design iterations using AI.',
      'Worked directly with the client to improve usability.'
    ],
    tools: ['Figma', 'ChatGPT', 'Gemini']
  },
  {
    role: 'Graphic Designer',
    company: 'Cars24',
    duration: 'February 2025 – April 2025',
    description: 'Created visual assets and marketing creatives while incorporating AI into the creative process.',
    contributions: [
      'Designed digital marketing creatives and interface assets.',
      'Supported multi-platform campaigns.',
      'Used AI to speed up concept generation and creative exploration.',
      'Improved creative efficiency through AI-generated design variations.'
    ],
    tools: ['Photoshop', 'Illustrator', 'ChatGPT', 'Firefly']
  }
]

const CAREER_SNAPSHOT = [
  { value: '5+', label: 'Professional Projects' },
  { value: 'AI-Assisted', label: 'Product Design' },
  { value: 'SaaS', label: 'Product Experience' },
  { value: 'UX', label: 'Research & Prototyping' },
  { value: 'Branding', label: 'Visual Design' },
  { value: 'Teamwork', label: 'Cross-functional Collaboration' }
]

export default function HomePage() {
  const [projects, setProjects] = useState<CaseStudyMetadata[]>([])
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
  const [isHovered, setIsHovered] = useState(false)
  const [activeFilter, setActiveFilter] = useState('All')
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const radiologyScreen = 'dashboard'

  useEffect(() => {
    async function fetchProjects() {
      try {
        const data = await getAllCaseStudies()
        setProjects(data)
      } catch (err: any) {
        console.error('Failed to load case studies:', err)
        setErrorMsg(err.stack || err.message || String(err))
      }
    }
    fetchProjects()
  }, [])

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const heroSec = document.getElementById('hero')
      if (heroSec) {
        const rect = heroSec.getBoundingClientRect()
        setMousePos({
          x: e.clientX - rect.left,
          y: e.clientY - rect.top
        })
      }
    }
    const heroSec = document.getElementById('hero')
    if (heroSec) {
      heroSec.addEventListener('mousemove', handleMouseMove)
      heroSec.addEventListener('mouseenter', () => setIsHovered(true))
      heroSec.addEventListener('mouseleave', () => setIsHovered(false))
    }
    return () => {
      if (heroSec) {
        heroSec.removeEventListener('mousemove', handleMouseMove)
      }
    }
  }, [])

  const filteredProjects = projects.filter((project) => {
    if (activeFilter === 'All') return true
    const categoryMatches = project.category ? project.category.toLowerCase() === activeFilter.toLowerCase() : false
    const tagMatches = project.tags?.some(tag => tag.toLowerCase() === activeFilter.toLowerCase()) || false
    return categoryMatches || tagMatches
  })

  return (
    <RootLayout>
      {/* ── Hero ─────────────────────────────── */}
      <section
        id="hero"
        className="relative overflow-hidden"
      >
        <AuroraBackground className="min-h-[calc(100vh-72px)] pt-20 pb-32 flex items-center">
          {/* Gradient orbs — ambient background */}
          <div
            aria-hidden
            className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full opacity-[0.06] blur-[120px]"
            style={{ background: 'var(--color-brand-500)' }}
          />
          <div
            aria-hidden
            className="absolute -bottom-40 -left-20 w-[400px] h-[400px] rounded-full opacity-[0.04] blur-[100px]"
            style={{ background: 'var(--color-accent-500)' }}
          />

          {/* Mouse following interactive gradient */}
          {isHovered && (
            <motion.div
              className="absolute pointer-events-none rounded-full z-0 opacity-[0.07] blur-[100px] hidden lg:block"
              style={{
                width: 400,
                height: 400,
                background: 'radial-gradient(circle, var(--color-brand-500) 0%, var(--color-accent-500) 50%, transparent 100%)',
                left: mousePos.x - 200,
                top: mousePos.y - 200,
              }}
              transition={{ type: 'tween', ease: 'backOut', duration: 0.3 }}
            />
          )}

          {/* Neural lines backdrop */}
          <div className="absolute inset-0 pointer-events-none opacity-[0.12] z-0">
            <svg className="w-full h-full" viewBox="0 0 1440 800" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M-100 150 C 300 250, 600 -50, 1000 200 C 1200 300, 1300 150, 1600 250" stroke="var(--color-brand-500)" strokeWidth="1" strokeDasharray="4 8" />
              <path d="M-50 450 C 400 350, 500 650, 900 500 C 1100 400, 1300 550, 1500 450" stroke="var(--color-accent-500)" strokeWidth="0.8" strokeDasharray="3 6" opacity="0.7" />
              <circle cx="300" cy="250" r="3" fill="var(--color-brand-400)" />
              <circle cx="1000" cy="200" r="4" fill="var(--color-accent-400)" className="animate-pulse" />
              <circle cx="400" cy="350" r="2.5" fill="var(--color-accent-500)" />
              <circle cx="900" cy="500" r="3" fill="var(--color-brand-500)" className="animate-pulse" />
            </svg>
          </div>

          <Container className="relative z-10 w-full">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
              {/* Text / Actions column */}
              <motion.div
                variants={staggerContainer}
                initial="hidden"
                animate="visible"
                className="lg:col-span-7 flex flex-col justify-center"
              >
                <motion.p
                  variants={fadeUp}
                  className="text-xs sm:text-sm font-semibold text-[var(--color-brand-500)] mb-4 tracking-widest uppercase"
                >
                  {SITE.role}
                </motion.p>

                <motion.div variants={fadeUp}>
                  <Heading 
                    as="h1" 
                    gradient 
                    className="text-[clamp(2.5rem,5.5vw,4.25rem)] tracking-tight leading-[1.08] font-extrabold"
                  >
                    {SITE.tagline}
                  </Heading>
                </motion.div>

                <motion.div variants={fadeUp} className="mt-6 max-w-xl">
                  <Text size="lg" balance className="text-[var(--fg-muted)] leading-relaxed">
                    I design AI-powered digital experiences, intelligent workflows, and automation solutions that combine user-centered design with the latest AI technologies to solve real business problems.
                  </Text>
                </motion.div>

                {/* Skill tags/chips */}
                <motion.div
                  variants={chipContainerVariants}
                  initial="hidden"
                  animate="visible"
                  className="flex flex-wrap gap-2 mt-8 max-w-xl"
                >
                  {SKILLS.map((skill) => (
                    <motion.span
                      key={skill}
                      variants={chipItemVariants}
                      className="px-3.5 py-1.5 text-xs font-medium rounded-full bg-[var(--bg-muted)] border border-[var(--border)] text-[var(--fg-muted)] hover:border-[var(--color-brand-500)] hover:text-[var(--color-brand-500)] transition-all duration-300 shadow-sm"
                    >
                      {skill}
                    </motion.span>
                  ))}
                </motion.div>

                <motion.div variants={fadeUp} className="mt-10 flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
                  <Magnetic range={60} strength={0.3} className="w-full sm:w-auto">
                    <Button size="lg" className="w-full sm:w-auto" asChild>
                      <Link to="#work">Explore AI Projects</Link>
                    </Button>
                  </Magnetic>
                  <Magnetic range={60} strength={0.3} className="w-full sm:w-auto">
                    <Button size="lg" variant="secondary" className="w-full sm:w-auto" asChild>
                      <a href="/resume.pdf" download="Sameeksha_Rai_Resume.pdf">Download Resume</a>
                    </Button>
                  </Magnetic>
                </motion.div>
              </motion.div>

              {/* Visual column */}
              <div className="lg:col-span-5 flex justify-center items-center relative mt-8 lg:mt-0">
                <div className="relative w-full max-w-[380px] sm:max-w-[420px] aspect-square flex items-center justify-center">
                  
                  {/* Glowing background behind image */}
                  <div className="absolute inset-4 bg-gradient-to-tr from-[var(--color-brand-500)] to-[var(--color-accent-500)] opacity-20 rounded-full blur-[60px] pointer-events-none" />

                  {/* Connecting lines SVG */}
                  <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-45" viewBox="0 0 100 100">
                    <path d="M 10 30 Q 30 10 50 30 T 90 30" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-[var(--color-brand-500)]/30" strokeDasharray="2 2" />
                    <path d="M 20 80 Q 50 60 80 80" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-[var(--color-accent-500)]/30" strokeDasharray="2 2" />
                    <line x1="15" y1="30" x2="45" y2="45" stroke="currentColor" strokeWidth="0.5" className="text-[var(--color-brand-500)]/40" />
                    <line x1="45" y1="45" x2="85" y2="25" stroke="currentColor" strokeWidth="0.5" className="text-[var(--color-brand-500)]/40" />
                    <line x1="45" y1="45" x2="50" y2="75" stroke="currentColor" strokeWidth="0.5" className="text-[var(--color-accent-500)]/40" />
                    
                    <circle cx="15" cy="30" r="2" className="fill-[var(--color-brand-500)] animate-pulse" />
                    <circle cx="85" cy="25" r="1.5" className="fill-[var(--color-brand-300)]" />
                    <circle cx="45" cy="45" r="2.5" className="fill-[var(--color-accent-500)] animate-ping" style={{ animationDuration: '2s' }} />
                    <circle cx="45" cy="45" r="2.2" className="fill-[var(--color-accent-500)]" />
                    <circle cx="50" cy="75" r="2" className="fill-[var(--color-brand-400)]" />
                  </svg>

                  {/* Core Hero Image Card */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.8, ease: 'easeOut', delay: 0.15 }}
                    className="relative z-10 w-[240px] sm:w-[280px] aspect-square rounded-[2rem] overflow-hidden border border-[var(--border)] bg-[var(--bg-muted)]/40 backdrop-blur-md shadow-2xl flex items-center justify-center group"
                  >
                    <img 
                      src={heroImg} 
                      alt="Sameeksha Rai - AI Product Designer" 
                      className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-700 select-none" 
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg)]/70 via-transparent to-transparent opacity-80" />
                  </motion.div>

                  {/* Floating AI Elements */}
                  {/* Element 1: Prompt Input Snippet */}
                  <motion.div
                    animate={{
                      y: [0, -8, 0],
                    }}
                    transition={{
                      duration: 5,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="absolute top-[8%] left-[-8%] z-20 px-3.5 py-2.5 rounded-2xl bg-[var(--bg-subtle)]/75 backdrop-blur-md border border-[var(--border)] shadow-xl text-[10px] font-mono text-[var(--fg)] max-w-[180px] select-none"
                  >
                    <div className="flex items-center gap-1.5 mb-1.5 text-[var(--color-brand-400)] font-medium">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span>agent.prompt</span>
                    </div>
                    <div className="text-[var(--fg-subtle)] leading-relaxed">
                      <span className="text-[var(--color-brand-400)]">const</span> model = <span className="text-[var(--color-accent-600)]">"gemini-pro"</span>;
                    </div>
                  </motion.div>

                  {/* Element 2: Flow Status Card */}
                  <motion.div
                    animate={{
                      y: [0, 10, 0],
                    }}
                    transition={{
                      duration: 6,
                      repeat: Infinity,
                      ease: "easeInOut",
                      delay: 0.8,
                    }}
                    className="absolute bottom-[10%] right-[-6%] z-20 p-3 rounded-2xl bg-[var(--bg-subtle)]/75 backdrop-blur-md border border-[var(--border)] shadow-xl max-w-[150px] select-none"
                  >
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 rounded-lg bg-[var(--color-brand-500)]/15 text-[var(--color-brand-500)]">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-[9px] uppercase tracking-wider text-[var(--fg-subtle)] font-semibold">Workflow</p>
                        <p className="text-xs font-bold text-[var(--fg)]">Active (99.4%)</p>
                      </div>
                    </div>
                  </motion.div>

                  {/* Element 3: Nodes Chip */}
                  <motion.div
                    animate={{
                      x: [0, -6, 0],
                      y: [0, 6, 0]
                    }}
                    transition={{
                      duration: 7,
                      repeat: Infinity,
                      ease: "easeInOut",
                      delay: 0.4
                    }}
                    className="absolute top-[62%] left-[-6%] z-20 px-3 py-1.5 rounded-full bg-[var(--bg-subtle)]/75 backdrop-blur-md border border-[var(--color-brand-500)]/20 text-[9px] font-semibold text-[var(--color-brand-500)] flex items-center gap-1.5 shadow-md select-none"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-brand-500)] animate-ping" />
                    <span>Neural Network</span>
                  </motion.div>

                </div>
              </div>
            </div>
          </Container>
        </AuroraBackground>
      </section>

      {/* ── Featured Work ─────────────────────────────── */}
      <Section id="work" className="bg-[var(--bg-subtle)]">
        <Container>
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={defaultViewport}
          >
            <motion.div variants={fadeUp} className="mb-12 text-center">
              <Heading as="h2">Featured Work</Heading>
              <Text className="mt-3 mx-auto max-w-xl text-[var(--fg-muted)]" balance>
                A collection of AI-powered products, digital experiences, and design solutions focused on solving real user and business problems.
              </Text>
            </motion.div>

            {/* Filter Chips */}
            <motion.div 
              variants={fadeUp}
              className="flex flex-wrap justify-center gap-3 mb-12"
            >
              {['All', 'AI Products', 'UX/UI', 'Automation', 'Branding'].map((category) => {
                const isActive = activeFilter === category
                return (
                  <button
                    key={category}
                    onClick={() => setActiveFilter(category)}
                    className={cn(
                      "px-4 py-2 text-xs font-semibold rounded-full border transition-all duration-300 cursor-pointer shadow-sm select-none",
                      isActive
                        ? "bg-[var(--color-brand-500)] border-[var(--color-brand-500)] text-white shadow-md shadow-[var(--color-brand-500)]/20 scale-105"
                        : "bg-[var(--bg-muted)] border-[var(--border)] text-[var(--fg-muted)] hover:border-[var(--color-brand-500)]/60 hover:text-[var(--color-brand-500)]"
                    )}
                  >
                    {category}
                  </button>
                )
              })}
            </motion.div>

            {errorMsg && (
              <div className="text-center py-4 px-6 mb-8 rounded bg-red-500/10 border border-red-500/20 text-red-400 font-mono text-xs max-w-xl mx-auto">
                Error loading case studies: {errorMsg}
              </div>
            )}

            <div 
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 py-8"
            >
              <AnimatePresence mode="popLayout">
                {filteredProjects.length > 0 ? (
                  filteredProjects.map((project) => (
                    <motion.div 
                      key={project.slug} 
                      initial={{ opacity: 0, y: 15, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -15, scale: 0.95 }}
                      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                      className="w-full"
                    >
                      <Magnetic range={40} strength={0.1} className="w-full">
                        <div className="flex flex-col w-full h-full bg-[var(--bg)] rounded-[var(--radius-xl)] overflow-hidden border border-[var(--border)] group/card hover:border-[var(--color-brand-500)]/50 hover:shadow-2xl transition-all duration-500 hover:-translate-y-2">
                          {/* Thumbnail */}
                          <div className="aspect-[16/10] overflow-hidden bg-[var(--bg-muted)] relative">
                            {project.slug === 'radiology' ? (
                              <div className="w-full h-full p-2 bg-slate-950">
                                <div className="w-full h-full rounded-md overflow-hidden border border-slate-800 bg-[#f8fafc] relative">
                                  <div className="absolute top-0 left-0 w-[200%] h-[200%] scale-50 origin-top-left select-none pointer-events-none">
                                    <RadiologyPrototype screen={radiologyScreen} interactive={false} />
                                  </div>
                                </div>
                              </div>
                            ) : project.thumbnail ? (
                              <img 
                                src={project.thumbnail} 
                                alt={project.title}
                                className="w-full h-full object-cover transition-transform duration-700 group-hover/card:scale-105 select-none"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-[var(--fg-muted)]">
                                No Image
                              </div>
                            )}
                            <span className="absolute top-4 left-4 px-2.5 py-1 text-[9px] font-bold tracking-widest uppercase rounded-full bg-[var(--bg-subtle)]/90 backdrop-blur-sm border border-[var(--border)] text-[var(--color-brand-500)] shadow-sm">
                              {project.category}
                            </span>
                          </div>


                          {/* Content */}
                          <div className="p-6 flex flex-col flex-grow">
                            <div className="flex-grow">
                              <Heading as="h3" size="sm" className="mb-2 group-hover/card:text-[var(--color-brand-500)] transition-colors duration-300">
                                {project.title}
                              </Heading>
                              
                              <Text size="sm" className="text-[var(--fg-muted)] mb-5 line-clamp-2 leading-relaxed">
                                {project.summary || project.description}
                              </Text>

                              {/* Attributes */}
                              <div className="space-y-3.5 my-4 pt-4 border-t border-[var(--border)] text-xs">
                                <div className="flex justify-between items-center">
                                  <span className="text-[var(--fg-subtle)] font-medium">Role</span>
                                  <span className="font-semibold text-[var(--fg)]">{project.role}</span>
                                </div>

                                {project.aiTools && project.aiTools.length > 0 && (
                                  <div className="flex flex-col gap-1.5 pt-1">
                                    <span className="text-[var(--fg-subtle)] font-medium">AI Tools</span>
                                    <div className="flex flex-wrap gap-1.5">
                                      {project.aiTools.map((tool) => (
                                        <span 
                                          key={tool} 
                                          className="px-2 py-0.5 text-[9px] font-semibold rounded bg-[var(--color-brand-500)]/10 text-[var(--color-brand-400)] border border-[var(--color-brand-500)]/20 hover:scale-105 hover:bg-[var(--color-brand-500)]/20 transition-all duration-300"
                                        >
                                          {tool}
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                {project.designTools && project.designTools.length > 0 && (
                                  <div className="flex justify-between items-center pt-1">
                                    <span className="text-[var(--fg-subtle)] font-medium">Design Tools</span>
                                    <span className="text-[var(--fg)] font-medium">{project.designTools.join(', ')}</span>
                                  </div>
                                )}

                                {project.techPlatform && (
                                  <div className="flex justify-between items-center">
                                    <span className="text-[var(--fg-subtle)] font-medium">Platform</span>
                                    <span className="text-[var(--fg)] font-medium">{project.techPlatform}</span>
                                  </div>
                                )}
                              </div>
                            </div>
                            
                            {/* Action Buttons */}
                            <div className="mt-6 pt-4 border-t border-[var(--border)] flex items-center gap-3 w-full lg:opacity-0 lg:group-hover/card:opacity-100 lg:translate-y-2 lg:group-hover/card:translate-y-0 transition-all duration-300 ease-[var(--ease-out-expo)]">
                              <Button size="sm" className="flex-1 text-xs font-semibold" asChild>
                                <Link to={`/projects/${project.slug}`}>View Case Study</Link>
                              </Button>
                              {project.liveDemo && (
                                <Button size="sm" variant="secondary" className="flex-1 text-xs font-semibold" asChild>
                                  <a href={project.liveDemo} target="_blank" rel="noopener noreferrer">
                                    Live Demo
                                  </a>
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      </Magnetic>
                    </motion.div>
                  ))
                ) : (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="col-span-full py-16 text-center"
                  >
                    <Text variant="subtle">No projects found.</Text>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </Container>
      </Section>

      {/* ── My AI Design Process ─────────────────────────── */}
      <Section id="process">
        <Container>
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={defaultViewport}
          >
            {/* Header */}
            <motion.div variants={fadeUp} className="mb-16 text-center max-w-2xl mx-auto">
              <Heading as="h2">My AI Design Process</Heading>
              <Text className="mt-4 text-[var(--fg-muted)] leading-relaxed" balance>
                Every project starts with understanding the problem—not the tool. I use AI to accelerate research, ideation, prototyping, and iteration while ensuring every design decision is driven by user needs and business goals.
              </Text>
            </motion.div>

            {/* Timeline wrapper */}
            <div className="relative">
              {/* Desktop Horizontal Connecting Line */}
              <div 
                aria-hidden
                className="absolute top-[42px] left-[10%] right-[10%] h-0.5 border-t-2 border-dashed border-[var(--border)] hidden lg:block z-0" 
              />
              
              {/* Mobile/Tablet Vertical Connecting Line */}
              <div 
                aria-hidden
                className="absolute left-[23px] top-6 bottom-6 w-0.5 border-l-2 border-dashed border-[var(--border)] lg:hidden z-0" 
              />

              {/* Steps Layout */}
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-10 lg:gap-6 relative z-10 pl-12 lg:pl-0">
                {PROCESS_STEPS.map((step) => {
                  const StepIcon = step.icon
                  return (
                    <motion.div
                      key={step.number}
                      variants={fadeUp}
                      className="relative group flex flex-col items-start lg:items-center text-left lg:text-center"
                    >
                      {/* Step Number & Node Icon */}
                      <div className="absolute left-[-48px] lg:relative lg:left-0 top-0 mb-4 z-20 flex items-center justify-center">
                        <motion.div
                          whileHover={{ scale: 1.1 }}
                          className="w-12 h-12 rounded-full bg-[var(--bg-muted)] border-2 border-[var(--border)] group-hover:border-[var(--color-brand-500)] flex items-center justify-center text-xs font-bold text-[var(--fg-muted)] group-hover:text-[var(--color-brand-500)] shadow-md group-hover:shadow-[var(--color-brand-500)]/15 transition-all duration-300 relative bg-[var(--bg)]"
                        >
                          <div className="absolute inset-0 rounded-full border border-[var(--color-brand-500)]/0 group-hover:border-[var(--color-brand-500)]/30 group-hover:animate-ping z-0 pointer-events-none" />
                          <span className="relative z-10">{step.number}</span>
                        </motion.div>
                      </div>

                      {/* Card Content */}
                      <div className="w-full bg-[var(--bg)] border border-[var(--border)] group-hover:border-[var(--color-brand-500)]/40 p-5 sm:p-6 rounded-[var(--radius-xl)] transition-all duration-500 shadow-sm group-hover:shadow-[var(--shadow-soft)] hover:-translate-y-1 flex flex-col h-full mt-2 lg:mt-4">
                        
                        {/* Icon */}
                        <div className="mb-4 text-[var(--color-brand-500)] group-hover:scale-110 transition-transform duration-300 self-start lg:self-center">
                          <StepIcon size={24} strokeWidth={1.8} />
                        </div>

                        {/* Title */}
                        <Heading as="h3" size="xs" className="mb-2 font-semibold">
                          {step.title}
                        </Heading>

                        {/* Description */}
                        <Text size="xs" className="text-[var(--fg-subtle)] leading-relaxed flex-grow">
                          {step.description}
                        </Text>

                        {/* Badges (if available) */}
                        {step.badges && step.badges.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-4 pt-4 border-t border-[var(--border)] justify-start lg:justify-center">
                            {step.badges.map((badge) => (
                              <span 
                                key={badge}
                                className="px-2 py-0.5 text-[9px] font-semibold rounded bg-[var(--bg-muted)] border border-[var(--border)] text-[var(--fg-muted)] group-hover:border-[var(--color-brand-500)]/30 group-hover:text-[var(--color-brand-500)] transition-colors duration-300"
                              >
                                {badge}
                              </span>
                            ))}
                          </div>
                        )}

                      </div>
                    </motion.div>
                  )
                })}
              </div>

            </div>

          </motion.div>
        </Container>
      </Section>

      {/* ── Core Expertise ──────────────────────────────── */}
      <Section id="expertise" className="bg-[var(--bg-subtle)]">
        <Container>
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={defaultViewport}
          >
            {/* Header */}
            <motion.div variants={fadeUp} className="mb-16 text-center max-w-2xl mx-auto">
              <Heading as="h2">Core Expertise</Heading>
              <Text className="mt-4 text-[var(--fg-muted)] leading-relaxed" balance>
                I combine AI, user-centered design, and prompt-driven product development to transform ideas into intelligent digital experiences. My expertise spans research, design, rapid prototyping, AI-assisted product building, and creative content generation.
              </Text>
            </motion.div>

            {/* Expertise Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 py-4">
              {CORE_EXPERTISE.map((exp, idx) => {
                const ExpIcon = exp.icon
                return (
                  <motion.div
                    key={exp.title}
                    variants={fadeUp}
                    className={cn(
                      "w-full h-full",
                      idx === 4 && "md:col-span-2 lg:col-span-1"
                    )}
                  >
                    <Magnetic range={40} strength={0.1} className="w-full h-full">
                      <div className="flex flex-col w-full h-full bg-[var(--bg)] rounded-[var(--radius-xl)] overflow-hidden border border-[var(--border)] p-6 sm:p-8 group/card hover:border-[var(--color-brand-500)]/50 hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 relative">
                        {/* Icon */}
                        <div className="mb-5 text-[var(--color-brand-500)] group-hover/card:scale-110 transition-transform duration-300 self-start">
                          <ExpIcon size={28} strokeWidth={1.8} />
                        </div>

                        {/* Title */}
                        <Heading as="h3" size="xs" className="mb-3 font-semibold group-hover/card:text-[var(--color-brand-500)] transition-colors duration-300">
                          {exp.title}
                        </Heading>

                        {/* Description */}
                        <Text size="sm" className="text-[var(--fg-subtle)] leading-relaxed flex-grow">
                          {exp.description}
                        </Text>

                        {/* Tool badges */}
                        <div className="flex flex-wrap gap-1.5 mt-6 pt-4 border-t border-[var(--border)]">
                          {exp.tools.map((tool) => (
                            <span 
                              key={tool}
                              className="px-2.5 py-1 text-[10px] font-semibold rounded bg-[var(--bg-muted)] border border-[var(--border)] text-[var(--fg-muted)] hover:border-[var(--color-brand-500)]/30 hover:text-[var(--color-brand-500)] transition-colors duration-300"
                            >
                              {tool}
                            </span>
                          ))}
                        </div>
                      </div>
                    </Magnetic>
                  </motion.div>
                )
              })}
            </div>

            {/* Highlighted Panel: How I Build AI Products */}
            <motion.div
              variants={fadeUp}
              className="mt-20 bg-[var(--bg)] border border-[var(--border)] rounded-[var(--radius-2xl)] p-8 md:p-12 shadow-xl relative overflow-hidden"
            >
              {/* Decorative side glow */}
              <div 
                aria-hidden
                className="absolute -right-20 -top-20 w-60 h-60 rounded-full opacity-[0.03] blur-[60px]"
                style={{ background: 'var(--color-brand-500)' }}
              />

              <div className="max-w-3xl mx-auto text-center">
                <Heading as="h3" size="sm" className="mb-4 text-[var(--fg)]">
                  How I Build AI Products
                </Heading>
                <Text size="base" className="text-[var(--fg-muted)] leading-relaxed" balance>
                  Every project begins with understanding user needs and business goals. I use AI to accelerate research, explore ideas, prototype solutions, and build functional products through prompt-driven development. By combining UX thinking, AI-assisted product building, and continuous iteration, I deliver experiences that are practical, scalable, and user-focused.
                </Text>
              </div>

              {/* Connected Steps Timeline */}
              <div className="mt-12 pt-8 border-t border-[var(--border)]">
                <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-4 text-xs font-mono text-[var(--fg-subtle)]">
                  {[
                    'Understand Problem',
                    'AI Research',
                    'UX Strategy',
                    'Design & Prototype',
                    'Build with AI Platforms',
                    'Refine with AI Agents',
                    'Test & Iterate',
                    'Deliver'
                  ].map((step, idx, arr) => (
                    <Fragment key={step}>
                      <motion.span 
                        whileHover={{ scale: 1.05, y: -2 }}
                        className="px-3 py-2 rounded-lg bg-[var(--bg-muted)] border border-[var(--border)] text-[var(--fg)] font-medium transition-all duration-300 shadow-sm"
                      >
                        {step}
                      </motion.span>
                      {idx < arr.length - 1 && (
                        <span className="text-[var(--color-brand-500)] font-bold px-1 select-none animate-pulse">→</span>
                      )}
                    </Fragment>
                  ))}
                </div>
              </div>

            </motion.div>

          </motion.div>
        </Container>
      </Section>

      {/* ── Professional Experience ─────────────────────── */}
      <Section id="experience">
        <Container>
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={defaultViewport}
          >
            {/* Header */}
            <motion.div variants={fadeUp} className="mb-16 text-center max-w-2xl mx-auto">
              <Heading as="h2">Professional Experience</Heading>
              <Text className="mt-4 text-[var(--fg-muted)] leading-relaxed" balance>
                My experience spans product design, UI/UX, branding, and AI-assisted product development. Across every role, I have focused on creating intuitive digital experiences while leveraging AI to accelerate research, design exploration, prototyping, and product delivery.
              </Text>
            </motion.div>

            {/* Vertical Timeline */}
            <div className="relative pl-8 sm:pl-16 max-w-4xl mx-auto">
              {/* Vertical connecting line */}
              <div 
                aria-hidden
                className="absolute left-[15px] sm:left-[31px] top-4 bottom-4 w-0.5 border-l-2 border-dashed border-[var(--border)] z-0" 
              />

              {/* Experience list */}
              <div className="space-y-12">
                {PROFESSIONAL_EXPERIENCE.map((exp) => (
                  <motion.div
                    key={`${exp.role}-${exp.company}`}
                    variants={fadeUp}
                    className="relative group z-10"
                  >
                    {/* Circle Node Icon */}
                    <div className="absolute left-[-41px] sm:left-[-61px] top-1.5 z-20 flex items-center justify-center">
                      <motion.div
                        whileHover={{ scale: 1.15 }}
                        className="w-8 h-8 sm:w-12 sm:h-12 rounded-full bg-[var(--bg-muted)] border-2 border-[var(--border)] group-hover:border-[var(--color-brand-500)] flex items-center justify-center text-[var(--fg-muted)] group-hover:text-[var(--color-brand-500)] shadow-md group-hover:shadow-[var(--color-brand-500)]/15 transition-all duration-300 bg-[var(--bg)]"
                      >
                        <Briefcase className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
                      </motion.div>
                    </div>

                    {/* Glassmorphic Card Container */}
                    <div className="w-full bg-[var(--bg)] border border-[var(--border)] group-hover:border-[var(--color-brand-500)]/40 p-6 sm:p-8 rounded-[var(--radius-xl)] transition-all duration-500 shadow-sm hover:shadow-xl hover:-translate-y-1 flex flex-col relative overflow-hidden backdrop-blur-sm bg-opacity-70 dark:bg-opacity-70">
                      
                      {/* Decorative side glow */}
                      <div 
                        aria-hidden
                        className="absolute right-0 top-0 w-24 h-24 rounded-full opacity-[0.01] group-hover:opacity-[0.03] blur-[30px] transition-opacity duration-500"
                        style={{ background: 'var(--color-brand-500)' }}
                      />

                      {/* Card Header (Role, Company, Duration) */}
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4 border-b border-[var(--border)] pb-4">
                        <div>
                          <Heading as="h3" size="xs" className="font-semibold text-[var(--fg)] group-hover:text-[var(--color-brand-500)] transition-colors duration-300">
                            {exp.role}
                          </Heading>
                          <Text size="sm" className="font-bold text-[var(--color-brand-400)] mt-0.5">
                            {exp.company}
                          </Text>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-[var(--fg-subtle)] bg-[var(--bg-muted)]/50 border border-[var(--border)] px-2.5 py-1 rounded-full self-start sm:self-center">
                          <Calendar size={12} className="text-[var(--color-brand-500)]" />
                          <span>{exp.duration}</span>
                        </div>
                      </div>

                      {/* Role Description */}
                      <Text size="sm" className="text-[var(--fg-muted)] leading-relaxed mb-5">
                        {exp.description}
                      </Text>

                      {/* Key Contributions */}
                      <div className="mb-6">
                        <Text size="xs" className="font-semibold text-[var(--fg)] uppercase tracking-wider mb-3">
                          Key Contributions
                        </Text>
                        <ul className="space-y-2.5 text-xs text-[var(--fg-subtle)] pl-4 list-disc marker:text-[var(--color-brand-500)]">
                          {exp.contributions.map((bullet, bIdx) => (
                            <li key={bIdx} className="leading-relaxed">
                              {bullet}
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Tools Used (Pill Tags) */}
                      <div className="flex flex-wrap gap-1.5 mt-auto pt-4 border-t border-[var(--border)]">
                        {exp.tools.map((tool) => (
                          <span 
                            key={tool}
                            className="px-2.5 py-1 text-[10px] font-semibold rounded bg-[var(--bg-muted)] border border-[var(--border)] text-[var(--fg-muted)] hover:border-[var(--color-brand-500)]/30 hover:text-[var(--color-brand-500)] transition-colors duration-300"
                          >
                            {tool}
                          </span>
                        ))}
                      </div>

                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Career Snapshot Section */}
            <div className="mt-24 pt-12 border-t border-[var(--border)]">
              <motion.div variants={fadeUp} className="text-center max-w-xl mx-auto mb-12">
                <Heading as="h3" size="sm">
                  Career Snapshot
                </Heading>
                <Text className="mt-2 text-[var(--fg-subtle)] text-xs" balance>
                  A high-level view of my key skills and competencies built across design and tech workflows.
                </Text>
              </motion.div>

              {/* Glassmorphic Metric Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-4xl mx-auto">
                {CAREER_SNAPSHOT.map((metric) => (
                  <motion.div
                    key={metric.label}
                    variants={fadeUp}
                  >
                    <Magnetic range={40} strength={0.15} className="w-full">
                      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-[var(--radius-xl)] p-6 text-center hover:border-[var(--color-brand-500)]/50 hover:shadow-xl transition-all duration-300 relative overflow-hidden group/snap select-none">
                        {/* Circle highlight */}
                        <div className="absolute -left-10 -bottom-10 w-24 h-24 rounded-full bg-[var(--color-brand-500)]/5 opacity-0 group-hover/snap:opacity-100 blur-xl transition-opacity duration-300" />
                        
                        <div className="text-2xl sm:text-3xl font-extrabold text-[var(--color-brand-500)] group-hover/snap:scale-105 transition-transform duration-300">
                          {metric.value}
                        </div>
                        <div className="text-xs sm:text-sm font-semibold text-[var(--fg)] mt-2">
                          {metric.label}
                        </div>
                      </div>
                    </Magnetic>
                  </motion.div>
                ))}
              </div>
            </div>

          </motion.div>
        </Container>
      </Section>

      {/* ── Placeholder: Contact ───────────────────────────── */}
      <Section id="contact" className="bg-[var(--bg-subtle)]">
        <Container>
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={defaultViewport}
            className="text-center max-w-xl mx-auto"
          >
            <motion.div variants={fadeUp}>
              <Heading as="h2">Let&apos;s work together</Heading>
            </motion.div>
            <motion.div variants={fadeUp} className="mt-4">
              <Text balance>Contact section will be built here.</Text>
            </motion.div>
            <motion.div variants={fadeUp} className="mt-8 flex justify-center">
              <Magnetic range={70} strength={0.35}>
                <Button size="xl" asChild>
                  <a href={`mailto:${SITE.email}`}>Get in touch</a>
                </Button>
              </Magnetic>
            </motion.div>
          </motion.div>
        </Container>
      </Section>
    </RootLayout>
  )
}
