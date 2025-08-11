import { Tool } from '@langchain/core/tools';
import { z } from 'zod';
import { LLMService } from '../services/llm';
import { Logger } from '../services/logger';
import { ProductSpecification, TechnicalSpecification, ToolResult } from '../types';

const TechnicalSpecInputSchema = z.object({
  productSpec: z.object({
    productVision: z.string(),
    features: z.array(z.object({
      name: z.string(),
      description: z.string(),
      priority: z.enum(['high', 'medium', 'low']),
      complexity: z.enum(['simple', 'medium', 'complex']),
    })),
  }),
  constraints: z.array(z.string()).optional(),
  scalabilityRequirements: z.string().optional(),
});

export class TechnicalSpecTool extends Tool {
  name = 'technical_spec_generator';
  description = 'Generates detailed technical specifications including architecture, technology stack, and implementation requirements';
  schema = TechnicalSpecInputSchema;

  private llmService: LLMService;

  constructor() {
    super();
    this.llmService = LLMService.getInstance();
  }

  async _call(input: z.infer<typeof TechnicalSpecInputSchema>): Promise<string> {
    try {
      Logger.info('TechnicalSpecTool: Starting technical specification generation');

      const result = await this.generateTechnicalSpec(input.productSpec, input.constraints, input.scalabilityRequirements);
      
      if (!result.success) {
        throw new Error(result.error ?? 'Failed to generate technical specification');
      }

      Logger.info('TechnicalSpecTool: Technical specification generated successfully');
      return JSON.stringify(result.data);
    } catch (error) {
      Logger.error('TechnicalSpecTool: Error generating technical specification', error);
      throw error;
    }
  }

  private async generateTechnicalSpec(
    productSpec: Partial<ProductSpecification>,
    constraints?: string[],
    scalabilityRequirements?: string
  ): Promise<ToolResult<TechnicalSpecification>> {
    try {
      const llm = this.llmService.getLLM();
      
      const prompt = this.createTechnicalSpecPrompt(productSpec, constraints, scalabilityRequirements);
      
      const response = await llm.invoke(prompt);
      const content = typeof response.content === 'string' ? response.content : JSON.stringify(response.content);
      
      const technicalSpec = this.parseTechnicalSpecResponse(content);
      
      return {
        success: true,
        data: technicalSpec,
        metadata: {
          model: 'technical-spec-generator',
          featuresCount: productSpec.features?.length ?? 0,
          outputLength: content.length,
        },
      };
    } catch (error) {
      Logger.error('TechnicalSpecTool: Error in generateTechnicalSpec', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      };
    }
  }

  private createTechnicalSpecPrompt(
    productSpec: Partial<ProductSpecification>,
    constraints?: string[],
    scalabilityRequirements?: string
  ): string {
    const featuresText = productSpec.features?.map(f => 
      `- ${f.name} (${f.complexity}): ${f.description}`
    ).join('\n') ?? '';

    return `
You are a senior technical architect. Based on the following product specification, generate a comprehensive technical specification.

PRODUCT SPECIFICATION:
Product Vision: ${productSpec.productVision ?? 'Not specified'}

Features:
${featuresText}

Technical Constraints: ${constraints?.join(', ') ?? 'None specified'}
Scalability Requirements: ${scalabilityRequirements ?? 'Standard web application scalability'}

Please provide a detailed technical specification in the following JSON format:

{
  "architecture": "Detailed system architecture description",
  "technologyStack": {
    "frontend": ["Technology 1", "Technology 2"],
    "backend": ["Technology 1", "Technology 2"],
    "database": ["Database type", "Additional storage"],
    "infrastructure": ["Cloud provider", "Services"],
    "thirdPartyServices": ["Service 1", "Service 2"]
  },
  "databaseDesign": {
    "type": "Database type (SQL/NoSQL/Hybrid)",
    "schema": "High-level schema description",
    "relationships": ["Key relationships and constraints"]
  },
  "apiSpecification": {
    "architecture": "REST/GraphQL/gRPC",
    "endpoints": ["Key API endpoints"],
    "authentication": "Authentication strategy",
    "documentation": "API documentation approach"
  },
  "securityRequirements": ["Security requirement 1", "Security requirement 2"],
  "performanceRequirements": ["Performance requirement 1", "Performance requirement 2"],
  "infrastructureRequirements": ["Infrastructure requirement 1", "Infrastructure requirement 2"],
  "deploymentStrategy": "Deployment and CI/CD strategy"
}

Focus on:
1. Scalable, maintainable architecture patterns
2. Modern, proven technology choices
3. Security best practices
4. Performance optimization strategies
5. Clear deployment and infrastructure requirements
6. API design that supports the product features

Consider the complexity of features when recommending technologies. Simple features may not need complex solutions.

Respond with only the JSON object, no additional text.
`;
  }

  private parseTechnicalSpecResponse(response: string): TechnicalSpecification {
    try {
      const cleanResponse = response.replace(/```json\n?/, '').replace(/```\n?$/, '').trim();
      const parsed = JSON.parse(cleanResponse);
      
      return {
        architecture: parsed.architecture || '',
        technologyStack: {
          frontend: Array.isArray(parsed.technologyStack?.frontend) ? parsed.technologyStack.frontend : [],
          backend: Array.isArray(parsed.technologyStack?.backend) ? parsed.technologyStack.backend : [],
          database: Array.isArray(parsed.technologyStack?.database) ? parsed.technologyStack.database : [],
          infrastructure: Array.isArray(parsed.technologyStack?.infrastructure) ? parsed.technologyStack.infrastructure : [],
          thirdPartyServices: Array.isArray(parsed.technologyStack?.thirdPartyServices) ? parsed.technologyStack.thirdPartyServices : [],
        },
        databaseDesign: {
          type: parsed.databaseDesign?.type || '',
          schema: parsed.databaseDesign?.schema || '',
          relationships: Array.isArray(parsed.databaseDesign?.relationships) ? parsed.databaseDesign.relationships : [],
        },
        apiSpecification: {
          architecture: parsed.apiSpecification?.architecture || '',
          endpoints: Array.isArray(parsed.apiSpecification?.endpoints) ? parsed.apiSpecification.endpoints : [],
          authentication: parsed.apiSpecification?.authentication || '',
          documentation: parsed.apiSpecification?.documentation || '',
        },
        securityRequirements: Array.isArray(parsed.securityRequirements) ? parsed.securityRequirements : [],
        performanceRequirements: Array.isArray(parsed.performanceRequirements) ? parsed.performanceRequirements : [],
        infrastructureRequirements: Array.isArray(parsed.infrastructureRequirements) ? parsed.infrastructureRequirements : [],
        deploymentStrategy: parsed.deploymentStrategy || '',
      };
    } catch (error) {
      Logger.error('TechnicalSpecTool: Error parsing response', error, { response });
      throw new Error('Failed to parse technical specification response');
    }
  }
}