export interface ProjectRequirements {
  description: string;
  projectName?: string;
  projectType?: string;
  constraints?: string[];
  targetAudience?: string;
  businessObjectives?: string[];
}

export interface ProductSpecification {
  productVision: string;
  objectives: string[];
  targetAudience: string[];
  features: Feature[];
  personas: UserPersona[];
  successMetrics: string[];
  competitiveAnalysis: string[];
  roadmap: string[];
}

export interface Feature {
  name: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  complexity: 'simple' | 'medium' | 'complex';
}

export interface UserPersona {
  name: string;
  description: string;
  goals: string[];
  painPoints: string[];
}

export interface TechnicalSpecification {
  architecture: string;
  technologyStack: TechnologyStack;
  databaseDesign: DatabaseDesign;
  apiSpecification: APISpecification;
  securityRequirements: string[];
  performanceRequirements: string[];
  infrastructureRequirements: string[];
  deploymentStrategy: string;
}

export interface TechnologyStack {
  frontend: string[];
  backend: string[];
  database: string[];
  infrastructure: string[];
  thirdPartyServices: string[];
}

export interface DatabaseDesign {
  type: string;
  schema: string;
  relationships: string[];
}

export interface APISpecification {
  architecture: string;
  endpoints: string[];
  authentication: string;
  documentation: string;
}

export interface EffortEstimation {
  totalEstimate: TimeEstimate;
  featureBreakdown: FeatureEstimate[];
  resourceRequirements: ResourceRequirement[];
  timeline: ProjectTimeline;
  riskAssessment: Risk[];
  costBreakdown: CostBreakdown;
}

export interface TimeEstimate {
  optimistic: number;
  realistic: number;
  pessimistic: number;
  unit: 'hours' | 'days' | 'weeks' | 'months';
}

export interface FeatureEstimate {
  feature: string;
  estimate: TimeEstimate;
  complexity: 'simple' | 'medium' | 'complex';
  dependencies: string[];
}

export interface ResourceRequirement {
  role: string;
  count: number;
  skillLevel: 'junior' | 'mid' | 'senior';
  duration: TimeEstimate;
}

export interface ProjectTimeline {
  phases: ProjectPhase[];
  milestones: Milestone[];
  criticalPath: string[];
}

export interface ProjectPhase {
  name: string;
  duration: TimeEstimate;
  deliverables: string[];
  dependencies: string[];
}

export interface Milestone {
  name: string;
  date: string;
  deliverables: string[];
}

export interface Risk {
  description: string;
  impact: 'low' | 'medium' | 'high';
  probability: 'low' | 'medium' | 'high';
  mitigation: string;
}

export interface CostBreakdown {
  development: number;
  infrastructure: number;
  thirdPartyServices: number;
  maintenance: number;
  total: number;
  currency: string;
}

export interface PresentationSlides {
  title: string;
  slides: Slide[];
  speakerNotes: SpeakerNote[];
}

export interface Slide {
  id: string;
  title: string;
  content: SlideContent[];
  layout: 'title' | 'content' | 'two-column' | 'image' | 'chart';
}

export interface SlideContent {
  type: 'text' | 'bullet' | 'image' | 'chart' | 'table';
  content: string;
  formatting?: Record<string, unknown>;
}

export interface SpeakerNote {
  slideId: string;
  notes: string;
}

export interface GoogleSheetsRecord {
  sheetId: string;
  sheetUrl: string;
  recordId: string;
  createdAt: string;
  status: 'created' | 'updated' | 'error';
}

export interface EvaluationResult {
  projectRequirements: ProjectRequirements;
  productSpecification: ProductSpecification;
  technicalSpecification: TechnicalSpecification;
  effortEstimation: EffortEstimation;
  presentationSlides: PresentationSlides;
  googleSheetsRecord: GoogleSheetsRecord;
  metadata: EvaluationMetadata;
}

export interface EvaluationMetadata {
  evaluationId: string;
  timestamp: string;
  processingTime: number;
  llmModel: string;
  toolsUsed: string[];
  errors: string[];
}

export interface ToolResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  metadata?: Record<string, unknown>;
}

export interface AgentConfig {
  llmModel: string;
  maxTokens: number;
  temperature: number;
  maxRetries: number;
  timeout: number;
}