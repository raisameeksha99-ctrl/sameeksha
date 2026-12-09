import React from 'react'
import { motion } from 'framer-motion'
import { Heading, Text } from '@/components'
import { staggerContainer, defaultViewport } from '@/lib/animations'
import { cn } from '@/lib/utils'
import * as Blocks from './Blocks'
import { RadiologyPrototype } from './RadiologyPrototype'
import { 
  RadiologyOverview, 
  RadiologyPrototypeContainer, 
  RadiologyDecisions, 
  RadiologyResearchTimeline, 
  RadiologyPersonasV2, 
  RadiologyJourneyV2, 
  RadiologyFlowV2, 
  RadiologyIAV2, 
  RadiologyDesignSystemV2,
  RadiologyReflection,
  RadiologyImpact,
  RadiologyNDANotice,
  RadiologyStickyCTA
} from './RadiologyShowcase'
import { FurnitPrototype } from './FurnitPrototype'
import { 
  FurnitOverview, 
  FurnitPrototypeContainer, 
  FurnitProblemStorytelling, 
  FurnitWorkflowExperience, 
  FurnitStrategy, 
  FurnitResearchSummary, 
  FurnitPersonas, 
  FurnitJourney, 
  FurnitFlow, 
  FurnitIA, 
  FurnitWireframes, 
  FurnitDesignSystem, 
  FurnitFinalDesign, 
  FurnitReflection,
  FurnitImpact, 
  FurnitNDANotice, 
  FurnitStickyCTA,
  FurnitHero
} from './FurnitShowcase'
import { ViewInPrototype } from './ViewInPrototype'
import {
  FinFlowOverview,
  FinFlowPrototypeContainer,
  FinFlowImpact,
  FinFlowFeatures,
  FinFlowDesignSystem,
  FinFlowStickyCTA
} from './finflow/FinFlowShowcase'

export const MDXComponents = {
  RadiologyPrototype,
  RadiologyOverview,
  RadiologyPrototypeContainer,
  RadiologyDecisions,
  RadiologyResearchTimeline,
  RadiologyPersonas: RadiologyPersonasV2,
  RadiologyJourney: RadiologyJourneyV2,
  RadiologyFlow: RadiologyFlowV2,
  RadiologyIA: RadiologyIAV2,
  RadiologyDesignSystem: RadiologyDesignSystemV2,
  RadiologyReflection,
  RadiologyImpact,
  RadiologyNDANotice,
  RadiologyStickyCTA,
  FurnitPrototype,
  FurnitOverview,
  FurnitPrototypeContainer,
  FurnitProblemStorytelling,
  FurnitWorkflowExperience,
  FurnitStrategy,
  FurnitResearchSummary,
  FurnitPersonas,
  FurnitJourney,
  FurnitFlow,
  FurnitIA,
  FurnitWireframes,
  FurnitDesignSystem,
  FurnitFinalDesign,
  FurnitReflection,
  FurnitImpact,
  FurnitNDANotice,
  FurnitStickyCTA,
  FurnitHero,
  ViewInPrototype,
  FinFlowOverview,
  FinFlowPrototypeContainer,
  FinFlowImpact,
  FinFlowFeatures,
  FinFlowDesignSystem,
  FinFlowStickyCTA,
  h1: (props: any) => <Heading as="h1" size="xl" className="mt-8 mb-4 sm:mt-12 sm:mb-6" {...props} />,
  h2: (props: any) => <Heading as="h2" size="lg" className="mt-10 mb-4 sm:mt-16 sm:mb-6 pb-2 border-b border-[var(--border)]" {...props} />,
  h3: (props: any) => <Heading as="h3" size="md" className="mt-6 mb-3 sm:mt-8 sm:mb-4" {...props} />,
  p: (props: any) => <Text className="mb-6 leading-relaxed opacity-90" {...props} />,
  ul: (props: any) => <ul className="list-disc list-inside mb-6 space-y-2 opacity-90" {...props} />,
  ol: (props: any) => <ol className="list-decimal list-inside mb-6 space-y-2 opacity-90" {...props} />,
  li: (props: any) => <li className="ml-4" {...props} />,
  blockquote: (props: any) => (
    <blockquote 
      className="border-l-4 border-[var(--color-brand-500)] pl-6 py-2 my-8 italic bg-[var(--bg-subtle)] rounded-r-lg" 
      {...props} 
    />
  ),
  img: (props: any) => (
    <div className="my-6 sm:my-12">
      <img className="rounded-2xl border border-[var(--border)] w-full object-cover shadow-2xl" {...props} />
      {props.alt && <p className="text-center text-sm mt-4 opacity-50 italic">{props.alt}</p>}
    </div>
  ),
  
  // Layout Components
  Section: ({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) => (
    <motion.section 
      initial="hidden"
      whileInView="visible"
      viewport={defaultViewport}
      variants={staggerContainer}
      className={cn(className ? className : "py-16 first:pt-0")}
    >
      <Heading as="h2" size="lg" className="mb-12">{title}</Heading>
      {children}
    </motion.section>
  ),
  Grid: ({ children, cols = 2, gap = 6 }: { children: React.ReactNode; cols?: number; gap?: number }) => {
    const colClasses: Record<number, string> = {
      1: 'grid-cols-1',
      2: 'grid-cols-1 md:grid-cols-2',
      3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
      4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
    }
    const gapClasses: Record<number, string> = {
      4: 'gap-4',
      6: 'gap-4 sm:gap-6',
      8: 'gap-4 sm:gap-8',
      12: 'gap-6 md:gap-12',
      16: 'gap-8 md:gap-16'
    }
    return (
      <div className={cn(
        'grid my-8 sm:my-12',
        colClasses[cols] || 'grid-cols-1 md:grid-cols-2',
        gapClasses[gap] || 'gap-4 sm:gap-6'
      )}>
        {children}
      </div>
    )
  },
  
  // Custom Research Blocks
  ...Blocks
}
