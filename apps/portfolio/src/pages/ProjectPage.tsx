import { useEffect, useState, Suspense } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { MDXProvider } from '@mdx-js/react'
import { getCaseStudyBySlug } from '@/lib/case-studies'
import type { CaseStudyModule } from '@/types/case-study'
import { CaseStudyLayout } from '@/components/case-study/CaseStudyLayout'
import { MDXComponents } from '@/components/case-study/MDXComponents'
import { Container, Text, Button, Heading } from '@/components'
import { ArrowLeft } from 'lucide-react'

import { RadiologyProvider } from '@/components/case-study/RadiologyContext'
import { FurnitProvider } from '@/components/case-study/FurnitContext'
import { BookCaseStudy } from '@/components/case-study/book/BookCaseStudy'
import { finflowBookSlides } from '@/components/case-study/finflow/finflowBookData'

export default function ProjectPage() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const [project, setProject] = useState<CaseStudyModule | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadProject() {
      if (!slug) return
      console.log('Loading project for slug:', slug)
      setLoading(true)
      try {
        const data = await getCaseStudyBySlug(slug)
        console.log('Project data loaded:', data)
        setProject(data)
      } catch (error) {
        console.error('Failed to load project:', error)
      } finally {
        setLoading(false)
      }
    }
    loadProject()
  }, [slug])

  if (loading) {
    return (
      <Container className="min-h-screen flex items-center justify-center">
        <Text>Loading project...</Text>
      </Container>
    )
  }

  if (!project || !project.default) {
    console.warn('Project not found or invalid:', slug)
    return (
      <Container className="min-h-screen flex flex-col items-center justify-center">
        <Heading as="h1">Project not found</Heading>
        <Button className="mt-6" onClick={() => navigate('/')}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Home
        </Button>
      </Container>
    )
  }

  const { default: Content, frontmatter } = project

  if (frontmatter.slug === 'finflow' || slug === 'finflow') {
    return (
      <BookCaseStudy
        projectTitle={frontmatter.title}
        slides={finflowBookSlides}
        liveUrl="/projects/finflow/prototype"
        liveLabel="View Website"
      />
    )
  }

  try {
    return (
      <FurnitProvider>
        <RadiologyProvider>
          <MDXProvider components={MDXComponents}>
            <CaseStudyLayout metadata={frontmatter} hideHeader={frontmatter.slug === 'furnit'}>
              <Suspense fallback={<div>Loading content...</div>}>
                <Content />
              </Suspense>
            </CaseStudyLayout>
          </MDXProvider>
        </RadiologyProvider>
      </FurnitProvider>
    )
  } catch (error) {
    console.error('Render error in ProjectPage:', error)
    return (
      <Container className="min-h-screen flex flex-col items-center justify-center">
        <Heading as="h2">Something went wrong rendering this project.</Heading>
        <Text className="mt-4">Please check the console for details.</Text>
        <Button className="mt-6" onClick={() => navigate('/')}>
          Back to Home
        </Button>
      </Container>
    )
  }
}
