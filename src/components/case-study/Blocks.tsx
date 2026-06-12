import React from 'react'
import { motion } from 'framer-motion'
import { Heading, Text } from '@/components'
import { fadeUp } from '@/lib/animations'


import * as Icons from 'lucide-react'

// 1. Research Methods Card
export const MethodCard = ({ title, description, icon }: { title: string, description: string, icon?: keyof typeof Icons }) => {
  const IconComponent = icon ? Icons[icon] as React.ElementType : null
  
  return (
    <motion.div 
      variants={fadeUp}
      className="p-6 rounded-2xl bg-[var(--bg-muted)] border border-[var(--border)] hover:border-[var(--color-brand-500)] transition-colors group"
    >
      <div className="h-10 w-10 rounded-lg bg-[var(--bg-subtle)] flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
         {IconComponent && <IconComponent className="w-5 h-5 text-[var(--color-brand-500)]" />}
      </div>
      <Heading as="h4" size="sm" className="mb-2">{title}</Heading>
      <Text size="sm" variant="subtle">{description}</Text>
    </motion.div>
  )
}

// 2. Stat Card with Progress Bar
export const StatCard = ({ value, label, subtext, percentage }: { value: string, label: string, subtext?: string, percentage: number }) => (
  <motion.div 
    variants={fadeUp}
    className="p-6 sm:p-8 rounded-2xl sm:rounded-3xl bg-[var(--bg-muted)] border border-[var(--border)] relative overflow-hidden"
  >
    <div className="relative z-10">
      <div className="flex items-baseline gap-2 mb-2">
        <span className="text-4xl font-display font-bold text-[var(--color-brand-500)]">{value}</span>
      </div>
      <Heading as="h4" size="xs" className="mb-3 uppercase tracking-widest opacity-70">{label}</Heading>
      <Text size="sm" variant="subtle" className="mb-6">{subtext}</Text>
      
      {/* Minimal Progress Bar */}
      <div className="h-1.5 w-full bg-[var(--bg-subtle)] rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          whileInView={{ width: `${percentage}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="h-full bg-[var(--color-brand-500)] rounded-full"
        />
      </div>
    </div>
  </motion.div>
)

// 3. Insight Card
export const InsightCard = ({ title, children }: { title: string, children: React.ReactNode }) => (
  <motion.div 
    variants={fadeUp}
    className="p-6 sm:p-8 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-[var(--bg-muted)] to-transparent border border-[var(--border)]"
  >
    <div className="flex items-start gap-4">
      <div className="mt-1 h-2 w-2 rounded-full bg-[var(--color-brand-500)] shrink-0" />
      <div>
        <Heading as="h4" size="sm" className="mb-3">{title}</Heading>
        <div className="opacity-80">{children}</div>
      </div>
    </div>
  </motion.div>
)

// 4. Pain Point Item
export const PainPoint = ({ title, description }: { title: string, description: string }) => (
  <motion.div 
    variants={fadeUp}
    className="flex gap-4 sm:gap-6 py-4 sm:py-6 border-b border-[var(--border)] last:border-0"
  >
    <div className="h-6 w-6 rounded-full border border-[var(--color-brand-500)] flex items-center justify-center shrink-0 mt-1">
      <div className="h-1.5 w-1.5 rounded-full bg-[var(--color-brand-500)]" />
    </div>
    <div>
      <Heading as="h4" size="sm" className="mb-1">{title}</Heading>
      <Text size="sm" variant="subtle">{description}</Text>
    </div>
  </motion.div>
)

// 5. Opportunity Card
export const OpportunityCard = ({ title, description, number }: { title: string, description: string, number: string }) => (
  <motion.div 
    variants={fadeUp}
    className="relative p-6 sm:p-8 rounded-2xl sm:rounded-3xl bg-[var(--color-brand-500)] text-white overflow-hidden group"
  >
    <div className="absolute -right-4 -top-4 text-8xl font-display font-bold opacity-10 group-hover:scale-110 transition-transform duration-500">
      {number}
    </div>
    <div className="relative z-10">
      <Heading as="h4" size="md" className="mb-4 text-white">{title}</Heading>
      <Text className="text-white/80">{description}</Text>
    </div>
  </motion.div>
)

// 6. Circular Progress Chart
export const ProgressCircle = ({ percentage, label, value }: { percentage: number, label: string, value: string }) => {
  const radius = 36
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (percentage / 100) * circumference

  return (
    <motion.div 
      variants={fadeUp}
      className="p-6 sm:p-8 rounded-2xl sm:rounded-3xl bg-[var(--bg-muted)] border border-[var(--border)] flex flex-col items-center text-center"
    >
      <div className="relative h-32 w-32 mb-6">
        <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
          {/* Background circle */}
          <circle
            className="text-[var(--bg-subtle)] stroke-current"
            strokeWidth="8"
            fill="transparent"
            r={radius}
            cx="50"
            cy="50"
          />
          {/* Progress circle */}
          <motion.circle
            className="text-[var(--color-brand-500)] stroke-current"
            strokeWidth="8"
            strokeLinecap="round"
            fill="transparent"
            r={radius}
            cx="50"
            cy="50"
            initial={{ strokeDasharray: circumference, strokeDashoffset: circumference }}
            whileInView={{ strokeDashoffset: offset }}
            transition={{ duration: 1.5, ease: "easeOut" }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-2xl font-bold font-display">{value}</span>
        </div>
      </div>
      <Heading as="h4" size="xs" className="mb-2 uppercase tracking-widest opacity-70">{label}</Heading>
    </motion.div>
  )
}
