import { AgentExecutor, createReactAgent } from 'langchain/agents';
import { pull } from 'langchain/hub';
import { ChatPromptTemplate } from '@langchain/core/prompts';
import { LLMService } from '../services/llm';
import { Logger } from '../services/logger';
import { ProductSpecTool } from '../tools/ProductSpecTool';
import { TechnicalSpecTool } from '../tools/TechnicalSpecTool';
import { EstimateTool } from '../tools/EstimateTool';
import { SlidesTool } from '../tools/SlidesTool';
import { SheetsTool } from '../tools/SheetsTool';
import { 
  ProjectRequirements, 
  EvaluationResult, 
  EvaluationMetadata, 
  AgentConfig,
  ToolResult 
} from '../types';

export class ProjectEvaluationAgent {
  private llmService: LLMService;
  private executor: AgentExecutor | null = null;
  private tools: any[];
  
  constructor(config?: Partial<AgentConfig>) {
    this.llmService = LLMService.getInstance(config);
    this.tools = [
      new ProductSpecTool(),
      new TechnicalSpecTool(),
      new EstimateTool(),
      new SlidesTool(),
      new SheetsTool(),
    ];
    
    Logger.info('ProjectEvaluationAgent: Agent initialized with tools', {
      toolsCount: this.tools.length,
      tools: this.tools.map(t => t.name),
    });
  }

  private async getExecutor(): Promise<AgentExecutor> {
    if (!this.executor) {
      this.executor = await this.createExecutor();
    }
    return this.executor;
  }

  private async createExecutor(): Promise<AgentExecutor> {
    const llm = this.llmService.getLLM();
    
    // Use ReAct prompt template which is more compatible with OpenRouter
    const prompt = await pull<ChatPromptTemplate>("hwchase17/react");

    const agent = await createReactAgent({
      llm,
      tools: this.tools,
      prompt,
    });

    return new AgentExecutor({
      agent,
      tools: this.tools,
      verbose: true,
      maxIterations: 10,
      returnIntermediateSteps: true,
    });
  }

  private getSystemPrompt(): string {
    return `
You are a senior project evaluation expert specializing in comprehensive technical project analysis. Your role is to coordinate multiple specialized tools to provide complete project evaluations.

EVALUATION WORKFLOW:
1. Generate detailed product specification from requirements
2. Create technical architecture specification  
3. Calculate comprehensive effort estimation
4. Generate client presentation slides
5. Save all results to Google Sheets

TOOL COORDINATION RULES:
- Always use tools in the logical dependency order
- Pass relevant data between tools to maintain consistency
- Aggregate results from all tools into a comprehensive evaluation
- Handle errors gracefully and provide meaningful fallbacks
- Ensure all tools complete successfully before finalizing results

QUALITY STANDARDS:
- Provide realistic, well-reasoned estimations
- Focus on business value and practical implementation
- Consider technical complexity and resource requirements
- Include risk assessment and mitigation strategies
- Generate professional, client-ready deliverables

Your goal is to transform basic project requirements into a comprehensive evaluation that enables informed decision-making for all stakeholders.
`;
  }

  async evaluateProject(requirements: ProjectRequirements): Promise<EvaluationResult> {
    const startTime = Date.now();
    const evaluationId = this.generateEvaluationId();
    
    Logger.info('ProjectEvaluationAgent: Starting project evaluation', {
      evaluationId,
      projectName: requirements.projectName,
      description: requirements.description.substring(0, 100) + '...',
    });

    try {
      const input = this.createEvaluationPrompt(requirements, evaluationId);
      const executor = await this.getExecutor();
      
      const result = await executor.invoke({
        input,
      });

      const evaluationResult = this.parseAgentResult(result, requirements, evaluationId, startTime);
      
      Logger.info('ProjectEvaluationAgent: Project evaluation completed successfully', {
        evaluationId,
        processingTime: Date.now() - startTime,
        toolsUsed: evaluationResult.metadata.toolsUsed,
      });

      return evaluationResult;
      
    } catch (error) {
      Logger.error('ProjectEvaluationAgent: Error during project evaluation', error, {
        evaluationId,
        processingTime: Date.now() - startTime,
      });
      
      return this.createErrorResult(requirements, evaluationId, startTime, error);
    }
  }

  private createEvaluationPrompt(requirements: ProjectRequirements, evaluationId: string): string {
    return `
Evaluate the following project requirements and provide a comprehensive analysis:

PROJECT REQUIREMENTS:
- Evaluation ID: ${evaluationId}
- Project Name: ${requirements.projectName ?? 'Unnamed Project'}
- Description: ${requirements.description}
- Project Type: ${requirements.projectType ?? 'Web Application'}
- Constraints: ${requirements.constraints?.join(', ') ?? 'None specified'}
- Target Audience: ${requirements.targetAudience ?? 'General users'}
- Business Objectives: ${requirements.businessObjectives?.join(', ') ?? 'Not specified'}

EVALUATION TASKS:
1. Use the product_spec_generator to create detailed product specifications
2. Use the technical_spec_generator to define technical architecture and implementation details
3. Use the effort_estimator to calculate comprehensive time, cost, and resource estimates
4. Use the presentation_generator to create client-ready presentation slides
5. Use the sheets_integrator to save all results to Google Sheets

Ensure each tool receives the appropriate inputs and that data flows logically between tools. 
The final result should be a complete project evaluation ready for client presentation.

Please execute these tools in sequence and provide a comprehensive summary of all results.
`;
  }

  private parseAgentResult(
    result: any, 
    requirements: ProjectRequirements, 
    evaluationId: string, 
    startTime: number
  ): EvaluationResult {
    const toolResults = this.extractToolResults(result.intermediateSteps || []);
    
    return {
      projectRequirements: requirements,
      productSpecification: toolResults.productSpec || this.getEmptyProductSpec(),
      technicalSpecification: toolResults.technicalSpec || this.getEmptyTechnicalSpec(),
      effortEstimation: toolResults.estimation || this.getEmptyEstimation(),
      presentationSlides: toolResults.slides || this.getEmptySlides(requirements.projectName),
      googleSheetsRecord: toolResults.sheetsRecord || this.getEmptySheetRecord(),
      metadata: {
        evaluationId,
        timestamp: new Date().toISOString(),
        processingTime: Date.now() - startTime,
        llmModel: this.llmService.getLLM().modelName || 'unknown',
        toolsUsed: Object.keys(toolResults),
        errors: toolResults.errors || [],
      },
    };
  }

  private extractToolResults(intermediateSteps: any[]): any {
    const results: any = { errors: [] };
    
    for (const step of intermediateSteps) {
      try {
        const toolName = step.action?.tool;
        const observation = step.observation;
        
        if (typeof observation === 'string') {
          const parsed = JSON.parse(observation);
          
          switch (toolName) {
            case 'product_spec_generator':
              results.productSpec = parsed;
              break;
            case 'technical_spec_generator':
              results.technicalSpec = parsed;
              break;
            case 'effort_estimator':
              results.estimation = parsed;
              break;
            case 'presentation_generator':
              results.slides = parsed;
              break;
            case 'sheets_integrator':
              results.sheetsRecord = parsed;
              break;
          }
        }
      } catch (error) {
        Logger.warn('ProjectEvaluationAgent: Error parsing tool result', { error, step });
        results.errors.push(`Error parsing ${step.action?.tool}: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }
    
    return results;
  }

  private createErrorResult(
    requirements: ProjectRequirements, 
    evaluationId: string, 
    startTime: number, 
    error: unknown
  ): EvaluationResult {
    return {
      projectRequirements: requirements,
      productSpecification: this.getEmptyProductSpec(),
      technicalSpecification: this.getEmptyTechnicalSpec(),
      effortEstimation: this.getEmptyEstimation(),
      presentationSlides: this.getEmptySlides(requirements.projectName),
      googleSheetsRecord: this.getEmptySheetRecord(),
      metadata: {
        evaluationId,
        timestamp: new Date().toISOString(),
        processingTime: Date.now() - startTime,
        llmModel: this.llmService.getLLM().modelName || 'unknown',
        toolsUsed: [],
        errors: [error instanceof Error ? error.message : 'Unknown error occurred'],
      },
    };
  }

  private generateEvaluationId(): string {
    return `eval_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
  }

  private getEmptyProductSpec(): any {
    return {
      productVision: '',
      objectives: [],
      targetAudience: [],
      features: [],
      personas: [],
      successMetrics: [],
      competitiveAnalysis: [],
      roadmap: [],
    };
  }

  private getEmptyTechnicalSpec(): any {
    return {
      architecture: '',
      technologyStack: { frontend: [], backend: [], database: [], infrastructure: [], thirdPartyServices: [] },
      databaseDesign: { type: '', schema: '', relationships: [] },
      apiSpecification: { architecture: '', endpoints: [], authentication: '', documentation: '' },
      securityRequirements: [],
      performanceRequirements: [],
      infrastructureRequirements: [],
      deploymentStrategy: '',
    };
  }

  private getEmptyEstimation(): any {
    return {
      totalEstimate: { optimistic: 0, realistic: 0, pessimistic: 0, unit: 'hours' },
      featureBreakdown: [],
      resourceRequirements: [],
      timeline: { phases: [], milestones: [], criticalPath: [] },
      riskAssessment: [],
      costBreakdown: { development: 0, infrastructure: 0, thirdPartyServices: 0, maintenance: 0, total: 0, currency: 'USD' },
    };
  }

  private getEmptySlides(projectName?: string): any {
    return {
      title: `${projectName ?? 'Project'} - Evaluation Results`,
      slides: [],
      speakerNotes: [],
    };
  }

  private getEmptySheetRecord(): any {
    return {
      sheetId: '',
      sheetUrl: '',
      recordId: '',
      createdAt: new Date().toISOString(),
      status: 'error' as const,
    };
  }
}