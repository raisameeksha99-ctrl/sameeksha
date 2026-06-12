import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { RootLayout } from '@/components/layout'
import { Container, Section, Heading, Text, Button, PinContainer, Magnetic } from '@/components'
import { fadeUp, staggerContainer, defaultViewport } from '@/lib/animations'
import { SITE } from '@/constants'
import { getAllCaseStudies } from '@/lib/case-studies'
import type { CaseStudyMetadata } from '@/types/case-study'
import { AuroraBackground } from '@/components/ui/aurora-background'

export default function HomePage() {
  const [projects, setProjects] = useState<CaseStudyMetadata[]>([])

  useEffect(() => {
    async function fetchProjects() {
      const data = await getAllCaseStudies()
      setProjects(data)
    }
    fetchProjects()
  }, [])

  return (
    <RootLayout>
      {/* ── Hero ─────────────────────────────── */}
      <section
        id="hero"
        className="relative overflow-hidden"
      >
        <AuroraBackground className="min-h-[calc(100vh-72px)] pt-20 pb-32">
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

          <Container>
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
              className="max-w-3xl"
            >
              <motion.p
                variants={fadeUp}
                className="text-sm font-medium text-[var(--color-brand-500)] mb-4 tracking-wide uppercase"
              >
                {SITE.role}
              </motion.p>

              <motion.div variants={fadeUp}>
                <Heading as="h1" gradient>
                  {SITE.tagline}
                </Heading>
              </motion.div>

              <motion.div variants={fadeUp} className="mt-6 max-w-xl">
                <Text size="lg" balance>
                  Architecture is set up. Start building your portfolio sections here —
                  the foundation is ready for animations, interactions, and great design.
                </Text>
              </motion.div>

               <motion.div variants={fadeUp} className="mt-10 flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
                <Magnetic range={60} strength={0.3} className="w-full sm:w-auto">
                  <Button size="lg" className="w-full sm:w-auto" asChild>
                    <Link to="#work">View my work</Link>
                  </Button>
                </Magnetic>
                <Magnetic range={60} strength={0.3} className="w-full sm:w-auto">
                  <Button size="lg" variant="secondary" className="w-full sm:w-auto" asChild>
                    <Link to="#about">About me</Link>
                  </Button>
                </Magnetic>
              </motion.div>
            </motion.div>
          </Container>
        </AuroraBackground>
      </section>

      {/* ── Selected Work ─────────────────────────────── */}
      <Section id="work" className="bg-[var(--bg-subtle)]">
        <Container>
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={defaultViewport}
          >
            <motion.div variants={fadeUp} className="mb-12 text-center">
              <Heading as="h2">Selected Work</Heading>
              <Text className="mt-3 mx-auto max-w-md" balance>
                Case studies and projects will live here.
              </Text>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 py-8 md:py-12">
              {projects.length > 0 ? (
                projects.map((project) => (
                  <motion.div key={project.slug} variants={fadeUp} className="w-full">
                    <Magnetic range={120} strength={0.15} className="w-full">
                      <div data-cursor="project" className="w-full h-full">
                        <PinContainer
                          title="View Project"
                          href={`/projects/${project.slug}`}
                        >
                          <div className="flex flex-col w-full min-h-[380px] sm:min-h-[450px] bg-[var(--bg)] rounded-[var(--radius-xl)] overflow-hidden border border-[var(--border)] group/card">
                            {/* Thumbnail */}
                            <div className="aspect-[16/10] overflow-hidden bg-[var(--bg-muted)] relative">
                              {project.thumbnail ? (
                                <img 
                                  src={project.thumbnail} 
                                  alt={project.title}
                                  className="w-full h-full object-cover transition-transform duration-500 group-hover/card:scale-105"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-[var(--fg-muted)]">
                                  No Image
                                </div>
                              )}
                            </div>
                            {/* Content */}
                            <div className="p-6">
                              <Text variant="subtle" size="xs" className="mb-2 uppercase tracking-widest">{project.category}</Text>
                              <Heading as="h3" size="sm" className="mb-4">
                                {project.title}
                              </Heading>
                              <Text variant="subtle" size="xs" className="opacity-60 group-hover/pin:opacity-100 transition-opacity flex items-center gap-2">
                                View Case Study <span className="text-lg">→</span>
                              </Text>
                            </div>
                          </div>
                        </PinContainer>
                      </div>
                    </Magnetic>
                  </motion.div>
                ))
              ) : (
                [1, 2].map((i) => (
                  <motion.div key={i} variants={fadeUp} className="w-full">
                    <PinContainer title={`Project ${i}`}>
                      <div className="flex flex-col w-full min-h-[380px] sm:min-h-[450px] bg-[var(--bg)] rounded-[var(--radius-xl)] overflow-hidden border border-[var(--border)]">
                        <div className="aspect-[16/10] bg-[var(--bg-muted)] flex items-center justify-center">
                          <Text variant="subtle">Coming Soon</Text>
                        </div>
                        <div className="p-6">
                          <Heading as="h3" size="sm">
                            Project {i}
                          </Heading>
                        </div>
                      </div>
                    </PinContainer>
                  </motion.div>
                ))
              )}
            </div>
          </motion.div>
        </Container>
      </Section>

      {/* ── Placeholder: About ─────────────────────────────── */}
      <Section id="about">
        <Container>
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={defaultViewport}
            className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-16 items-center"
          >
            <motion.div variants={fadeUp}>
              <Heading as="h2">About me</Heading>
              <Text className="mt-4" balance>
                Your story and design philosophy will go here.
              </Text>
            </motion.div>
            <motion.div
              variants={fadeUp}
              className="aspect-square rounded-[var(--radius-2xl)] bg-[var(--bg-muted)] border border-[var(--border)]"
            />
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
