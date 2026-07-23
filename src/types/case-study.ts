export interface CaseStudyMetadata {
  title: string;
  description: string;
  role: string;
  duration: string;
  category: string;
  thumbnail: string;
  slug: string;
  tags?: string[];
  summary?: string;
  aiTools?: string[];
  designTools?: string[];
  techPlatform?: string;
  liveDemo?: string;
}

export interface CaseStudyModule {
  default: React.ComponentType;
  frontmatter: CaseStudyMetadata;
}
