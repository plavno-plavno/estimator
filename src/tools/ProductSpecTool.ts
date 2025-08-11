import { Tool } from '@langchain/core/tools';
import { z } from 'zod';
import { LLMService } from '../services/llm';
import { Logger } from '../services/logger';
import { ProjectRequirements, ProductSpecification, ToolResult } from '../types';

const ProductSpecInputSchema = z.object({
  requirements: z.object({
    description: z.string(),
    projectName: z.string().optional(),
    projectType: z.string().optional(),
    constraints: z.array(z.string()).optional(),
    targetAudience: z.string().optional(),
    businessObjectives: z.array(z.string()).optional(),
  }),
});

export class ProductSpecTool extends Tool {
  name = 'product_spec_generator';
  description = 'Generates comprehensive product specifications from project requirements including features, personas, and market analysis';
  schema = ProductSpecInputSchema;

  private llmService: LLMService;

  constructor() {
    super();
    this.llmService = LLMService.getInstance();
  }

  async _call(input: z.infer<typeof ProductSpecInputSchema>): Promise<string> {
    try {
      Logger.info('ProductSpecTool: Starting product specification generation', { 
        projectName: input.requirements.projectName 
      });

      const result = await this.generateProductSpec(input.requirements);
      
      if (!result.success) {
        throw new Error(result.error ?? 'Failed to generate product specification');
      }

      Logger.info('ProductSpecTool: Product specification generated successfully');
      return JSON.stringify(result.data);
    } catch (error) {
      Logger.error('ProductSpecTool: Error generating product specification', error);
      throw error;
    }
  }

  private async generateProductSpec(requirements: ProjectRequirements): Promise<ToolResult<ProductSpecification>> {
    try {
      const llm = this.llmService.getLLM();
      
      const prompt = this.createProductSpecPrompt(requirements);
      
      const response = await llm.invoke(prompt);
      const content = typeof response.content === 'string' ? response.content : JSON.stringify(response.content);
      
      const productSpec = this.parseProductSpecResponse(content);
      
      return {
        success: true,
        data: productSpec,
        metadata: {
          model: 'product-spec-generator',
          inputLength: requirements.description.length,
          outputLength: content.length,
        },
      };
    } catch (error) {
      Logger.error('ProductSpecTool: Error in generateProductSpec', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      };
    }
  }

  private createProductSpecPrompt(requirements: ProjectRequirements): string {
    return `
You are a product management expert. Based on the following project requirements, generate a comprehensive product specification.

PROJECT REQUIREMENTS:
- Description: ${requirements.description}
- Project Name: ${requirements.projectName ?? 'Not specified'}
- Project Type: ${requirements.projectType ?? 'Not specified'}
- Constraints: ${requirements.constraints?.join(', ') ?? 'None specified'}
- Target Audience: ${requirements.targetAudience ?? 'Not specified'}
- Business Objectives: ${requirements.businessObjectives?.join(', ') ?? 'Not specified'}

Please provide a detailed product specification in the following JSON format:

{
  "productVision": "Clear, compelling product vision statement",
  "objectives": ["Primary objective 1", "Primary objective 2", "Primary objective 3"],
  "targetAudience": ["Audience segment 1", "Audience segment 2", "Audience segment 3"],
  "features": [
    {
      "name": "Feature name",
      "description": "Detailed feature description",
      "priority": "high|medium|low",
      "complexity": "simple|medium|complex"
    }
  ],
  "personas": [
    {
      "name": "Persona name",
      "description": "Persona description",
      "goals": ["Goal 1", "Goal 2"],
      "painPoints": ["Pain point 1", "Pain point 2"]
    }
  ],
  "successMetrics": ["Metric 1", "Metric 2", "Metric 3"],
  "competitiveAnalysis": ["Competitive insight 1", "Competitive insight 2"],
  "roadmap": ["Phase 1 deliverables", "Phase 2 deliverables", "Phase 3 deliverables"]
}

Focus on:
1. Creating a clear product vision that aligns with business objectives
2. Identifying 5-10 core features with appropriate prioritization
3. Defining 2-3 detailed user personas
4. Establishing measurable success metrics
5. Providing competitive market insights
6. Creating a logical product roadmap

Respond with only the JSON object, no additional text.
`;
  }

  private parseProductSpecResponse(response: string): ProductSpecification {
    try {
      const cleanResponse = response.replace(/```json\n?/, '').replace(/```\n?$/, '').trim();
      const parsed = JSON.parse(cleanResponse);
      
      return {
        productVision: parsed.productVision || '',
        objectives: Array.isArray(parsed.objectives) ? parsed.objectives : [],
        targetAudience: Array.isArray(parsed.targetAudience) ? parsed.targetAudience : [],
        features: Array.isArray(parsed.features) ? parsed.features.map((f: unknown) => ({
          name: typeof f === 'object' && f !== null && 'name' in f ? String(f.name) : '',
          description: typeof f === 'object' && f !== null && 'description' in f ? String(f.description) : '',
          priority: typeof f === 'object' && f !== null && 'priority' in f && 
                   ['high', 'medium', 'low'].includes(String(f.priority)) ? String(f.priority) : 'medium',
          complexity: typeof f === 'object' && f !== null && 'complexity' in f && 
                     ['simple', 'medium', 'complex'].includes(String(f.complexity)) ? String(f.complexity) : 'medium',
        })) : [],
        personas: Array.isArray(parsed.personas) ? parsed.personas.map((p: unknown) => ({
          name: typeof p === 'object' && p !== null && 'name' in p ? String(p.name) : '',
          description: typeof p === 'object' && p !== null && 'description' in p ? String(p.description) : '',
          goals: typeof p === 'object' && p !== null && 'goals' in p && Array.isArray(p.goals) ? p.goals : [],
          painPoints: typeof p === 'object' && p !== null && 'painPoints' in p && Array.isArray(p.painPoints) ? p.painPoints : [],
        })) : [],
        successMetrics: Array.isArray(parsed.successMetrics) ? parsed.successMetrics : [],
        competitiveAnalysis: Array.isArray(parsed.competitiveAnalysis) ? parsed.competitiveAnalysis : [],
        roadmap: Array.isArray(parsed.roadmap) ? parsed.roadmap : [],
      };
    } catch (error) {
      Logger.error('ProductSpecTool: Error parsing response', error, { response });
      throw new Error('Failed to parse product specification response');
    }
  }
}