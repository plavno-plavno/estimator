import { Tool } from '@langchain/core/tools';
import { z } from 'zod';
import { LLMService } from '../services/llm';
import { Logger } from '../services/logger';
import { ProductSpecification, TechnicalSpecification, EffortEstimation, ToolResult } from '../types';

const EstimateInputSchema = z.object({
  productSpec: z.object({
    features: z.array(z.object({
      name: z.string(),
      description: z.string(),
      priority: z.enum(['high', 'medium', 'low']),
      complexity: z.enum(['simple', 'medium', 'complex']),
    })),
  }),
  technicalSpec: z.object({
    architecture: z.string(),
    technologyStack: z.object({
      frontend: z.array(z.string()),
      backend: z.array(z.string()),
      database: z.array(z.string()),
    }),
  }),
  teamSize: z.number().optional(),
  timelineConstraints: z.string().optional(),
});

export class EstimateTool extends Tool {
  name = 'effort_estimator';
  description = 'Calculates comprehensive effort estimation including time, resources, and cost analysis with risk assessment';
  schema = EstimateInputSchema;

  private llmService: LLMService;

  constructor() {
    super();
    this.llmService = LLMService.getInstance();
  }

  async _call(input: z.infer<typeof EstimateInputSchema>): Promise<string> {
    try {
      Logger.info('EstimateTool: Starting effort estimation generation', {
        featuresCount: input.productSpec.features.length,
        teamSize: input.teamSize,
      });

      const result = await this.generateEffortEstimation(
        input.productSpec,
        input.technicalSpec,
        input.teamSize,
        input.timelineConstraints
      );
      
      if (!result.success) {
        throw new Error(result.error ?? 'Failed to generate effort estimation');
      }

      Logger.info('EstimateTool: Effort estimation generated successfully');
      return JSON.stringify(result.data);
    } catch (error) {
      Logger.error('EstimateTool: Error generating effort estimation', error);
      throw error;
    }
  }

  private async generateEffortEstimation(
    productSpec: Partial<ProductSpecification>,
    technicalSpec: Partial<TechnicalSpecification>,
    teamSize?: number,
    timelineConstraints?: string
  ): Promise<ToolResult<EffortEstimation>> {
    try {
      const llm = this.llmService.getLLM();
      
      const prompt = this.createEstimationPrompt(productSpec, technicalSpec, teamSize, timelineConstraints);
      
      const response = await llm.invoke(prompt);
      const content = typeof response.content === 'string' ? response.content : JSON.stringify(response.content);
      
      const estimation = this.parseEstimationResponse(content);
      
      return {
        success: true,
        data: estimation,
        metadata: {
          model: 'effort-estimator',
          featuresCount: productSpec.features?.length ?? 0,
          teamSize: teamSize,
          outputLength: content.length,
        },
      };
    } catch (error) {
      Logger.error('EstimateTool: Error in generateEffortEstimation', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      };
    }
  }

  private createEstimationPrompt(
    productSpec: Partial<ProductSpecification>,
    technicalSpec: Partial<TechnicalSpecification>,
    teamSize?: number,
    timelineConstraints?: string
  ): string {
    const featuresText = productSpec.features?.map(f => 
      `- ${f.name} (${f.complexity} complexity, ${f.priority} priority): ${f.description}`
    ).join('\n') ?? '';

    const techStackText = [
      `Frontend: ${technicalSpec.technologyStack?.frontend?.join(', ') ?? 'Not specified'}`,
      `Backend: ${technicalSpec.technologyStack?.backend?.join(', ') ?? 'Not specified'}`,
      `Database: ${technicalSpec.technologyStack?.database?.join(', ') ?? 'Not specified'}`,
    ].join('\n');

    return `
You are a senior project manager and estimation expert. Based on the following specifications, provide a comprehensive effort estimation.

FEATURES TO IMPLEMENT:
${featuresText}

TECHNICAL ARCHITECTURE:
${technicalSpec.architecture ?? 'Standard web application architecture'}

TECHNOLOGY STACK:
${techStackText}

CONSTRAINTS:
- Team Size: ${teamSize ?? 'Not specified (assume standard team)'}
- Timeline Constraints: ${timelineConstraints ?? 'None specified'}

Please provide a detailed effort estimation in the following JSON format:

{
  "totalEstimate": {
    "optimistic": 120,
    "realistic": 160,
    "pessimistic": 220,
    "unit": "hours"
  },
  "featureBreakdown": [
    {
      "feature": "Feature name",
      "estimate": {
        "optimistic": 20,
        "realistic": 30,
        "pessimistic": 40,
        "unit": "hours"
      },
      "complexity": "simple|medium|complex",
      "dependencies": ["Dependency 1", "Dependency 2"]
    }
  ],
  "resourceRequirements": [
    {
      "role": "Frontend Developer",
      "count": 1,
      "skillLevel": "mid",
      "duration": {
        "optimistic": 60,
        "realistic": 80,
        "pessimistic": 100,
        "unit": "hours"
      }
    }
  ],
  "timeline": {
    "phases": [
      {
        "name": "Planning & Setup",
        "duration": {
          "optimistic": 1,
          "realistic": 1.5,
          "pessimistic": 2,
          "unit": "weeks"
        },
        "deliverables": ["Architecture design", "Development setup"],
        "dependencies": []
      }
    ],
    "milestones": [
      {
        "name": "MVP Release",
        "date": "2024-03-15",
        "deliverables": ["Core features implemented", "Basic testing completed"]
      }
    ],
    "criticalPath": ["Planning", "Core Development", "Testing", "Deployment"]
  },
  "riskAssessment": [
    {
      "description": "Technology learning curve",
      "impact": "medium",
      "probability": "low",
      "mitigation": "Provide training and documentation"
    }
  ],
  "costBreakdown": {
    "development": 50000,
    "infrastructure": 5000,
    "thirdPartyServices": 2000,
    "maintenance": 10000,
    "total": 67000,
    "currency": "USD"
  }
}

Estimation Guidelines:
1. Use Three-Point Estimation (optimistic, realistic, pessimistic)
2. Consider feature complexity and interdependencies
3. Account for setup, testing, deployment, and documentation time
4. Include buffer time for unknown unknowns (15-25%)
5. Factor in technology stack complexity
6. Consider team experience and ramp-up time
7. Include QA, code review, and deployment overhead

Base your estimates on:
- Simple features: 8-20 hours
- Medium features: 20-50 hours  
- Complex features: 50-120 hours
- Add overhead for architecture setup, testing, deployment

Respond with only the JSON object, no additional text.
`;
  }

  private parseEstimationResponse(response: string): EffortEstimation {
    try {
      const cleanResponse = response.replace(/```json\n?/, '').replace(/```\n?$/, '').trim();
      const parsed = JSON.parse(cleanResponse);
      
      return {
        totalEstimate: {
          optimistic: parsed.totalEstimate?.optimistic ?? 0,
          realistic: parsed.totalEstimate?.realistic ?? 0,
          pessimistic: parsed.totalEstimate?.pessimistic ?? 0,
          unit: parsed.totalEstimate?.unit ?? 'hours',
        },
        featureBreakdown: Array.isArray(parsed.featureBreakdown) ? parsed.featureBreakdown.map((f: unknown) => ({
          feature: typeof f === 'object' && f !== null && 'feature' in f ? String(f.feature) : '',
          estimate: {
            optimistic: typeof f === 'object' && f !== null && 'estimate' in f && 
                      typeof f.estimate === 'object' && f.estimate !== null && 'optimistic' in f.estimate ? 
                      Number(f.estimate.optimistic) : 0,
            realistic: typeof f === 'object' && f !== null && 'estimate' in f && 
                      typeof f.estimate === 'object' && f.estimate !== null && 'realistic' in f.estimate ? 
                      Number(f.estimate.realistic) : 0,
            pessimistic: typeof f === 'object' && f !== null && 'estimate' in f && 
                        typeof f.estimate === 'object' && f.estimate !== null && 'pessimistic' in f.estimate ? 
                        Number(f.estimate.pessimistic) : 0,
            unit: typeof f === 'object' && f !== null && 'estimate' in f && 
                  typeof f.estimate === 'object' && f.estimate !== null && 'unit' in f.estimate ? 
                  String(f.estimate.unit) : 'hours',
          },
          complexity: typeof f === 'object' && f !== null && 'complexity' in f && 
                      ['simple', 'medium', 'complex'].includes(String(f.complexity)) ? 
                      String(f.complexity) as 'simple' | 'medium' | 'complex' : 'medium',
          dependencies: typeof f === 'object' && f !== null && 'dependencies' in f && 
                       Array.isArray(f.dependencies) ? f.dependencies : [],
        })) : [],
        resourceRequirements: Array.isArray(parsed.resourceRequirements) ? parsed.resourceRequirements.map((r: unknown) => ({
          role: typeof r === 'object' && r !== null && 'role' in r ? String(r.role) : '',
          count: typeof r === 'object' && r !== null && 'count' in r ? Number(r.count) : 1,
          skillLevel: typeof r === 'object' && r !== null && 'skillLevel' in r && 
                     ['junior', 'mid', 'senior'].includes(String(r.skillLevel)) ? 
                     String(r.skillLevel) as 'junior' | 'mid' | 'senior' : 'mid',
          duration: {
            optimistic: typeof r === 'object' && r !== null && 'duration' in r && 
                       typeof r.duration === 'object' && r.duration !== null && 'optimistic' in r.duration ? 
                       Number(r.duration.optimistic) : 0,
            realistic: typeof r === 'object' && r !== null && 'duration' in r && 
                      typeof r.duration === 'object' && r.duration !== null && 'realistic' in r.duration ? 
                      Number(r.duration.realistic) : 0,
            pessimistic: typeof r === 'object' && r !== null && 'duration' in r && 
                        typeof r.duration === 'object' && r.duration !== null && 'pessimistic' in r.duration ? 
                        Number(r.duration.pessimistic) : 0,
            unit: typeof r === 'object' && r !== null && 'duration' in r && 
                  typeof r.duration === 'object' && r.duration !== null && 'unit' in r.duration ? 
                  String(r.duration.unit) : 'hours',
          },
        })) : [],
        timeline: {
          phases: Array.isArray(parsed.timeline?.phases) ? parsed.timeline.phases.map((p: unknown) => ({
            name: typeof p === 'object' && p !== null && 'name' in p ? String(p.name) : '',
            duration: {
              optimistic: typeof p === 'object' && p !== null && 'duration' in p && 
                         typeof p.duration === 'object' && p.duration !== null && 'optimistic' in p.duration ? 
                         Number(p.duration.optimistic) : 0,
              realistic: typeof p === 'object' && p !== null && 'duration' in p && 
                        typeof p.duration === 'object' && p.duration !== null && 'realistic' in p.duration ? 
                        Number(p.duration.realistic) : 0,
              pessimistic: typeof p === 'object' && p !== null && 'duration' in p && 
                          typeof p.duration === 'object' && p.duration !== null && 'pessimistic' in p.duration ? 
                          Number(p.duration.pessimistic) : 0,
              unit: typeof p === 'object' && p !== null && 'duration' in p && 
                    typeof p.duration === 'object' && p.duration !== null && 'unit' in p.duration ? 
                    String(p.duration.unit) : 'weeks',
            },
            deliverables: typeof p === 'object' && p !== null && 'deliverables' in p && 
                         Array.isArray(p.deliverables) ? p.deliverables : [],
            dependencies: typeof p === 'object' && p !== null && 'dependencies' in p && 
                         Array.isArray(p.dependencies) ? p.dependencies : [],
          })) : [],
          milestones: Array.isArray(parsed.timeline?.milestones) ? parsed.timeline.milestones.map((m: unknown) => ({
            name: typeof m === 'object' && m !== null && 'name' in m ? String(m.name) : '',
            date: typeof m === 'object' && m !== null && 'date' in m ? String(m.date) : '',
            deliverables: typeof m === 'object' && m !== null && 'deliverables' in m && 
                         Array.isArray(m.deliverables) ? m.deliverables : [],
          })) : [],
          criticalPath: Array.isArray(parsed.timeline?.criticalPath) ? parsed.timeline.criticalPath : [],
        },
        riskAssessment: Array.isArray(parsed.riskAssessment) ? parsed.riskAssessment.map((risk: unknown) => ({
          description: typeof risk === 'object' && risk !== null && 'description' in risk ? String(risk.description) : '',
          impact: typeof risk === 'object' && risk !== null && 'impact' in risk && 
                  ['low', 'medium', 'high'].includes(String(risk.impact)) ? 
                  String(risk.impact) as 'low' | 'medium' | 'high' : 'medium',
          probability: typeof risk === 'object' && risk !== null && 'probability' in risk && 
                       ['low', 'medium', 'high'].includes(String(risk.probability)) ? 
                       String(risk.probability) as 'low' | 'medium' | 'high' : 'medium',
          mitigation: typeof risk === 'object' && risk !== null && 'mitigation' in risk ? String(risk.mitigation) : '',
        })) : [],
        costBreakdown: {
          development: parsed.costBreakdown?.development ?? 0,
          infrastructure: parsed.costBreakdown?.infrastructure ?? 0,
          thirdPartyServices: parsed.costBreakdown?.thirdPartyServices ?? 0,
          maintenance: parsed.costBreakdown?.maintenance ?? 0,
          total: parsed.costBreakdown?.total ?? 0,
          currency: parsed.costBreakdown?.currency ?? 'USD',
        },
      };
    } catch (error) {
      Logger.error('EstimateTool: Error parsing response', error, { response });
      throw new Error('Failed to parse effort estimation response');
    }
  }
}