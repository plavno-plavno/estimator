import { ProjectEvaluationAgent } from '../../src/agents/ProjectEvaluationAgent';
import { LLMService } from '../../src/services/llm';
import { ProjectRequirements } from '../../src/types';

jest.mock('../../src/services/llm');
jest.mock('../../src/tools/ProductSpecTool');
jest.mock('../../src/tools/TechnicalSpecTool');
jest.mock('../../src/tools/EstimateTool');
jest.mock('../../src/tools/SlidesTool');
jest.mock('../../src/tools/SheetsTool');
jest.mock('langchain/agents');

const mockLLMService = LLMService as jest.MockedClass<typeof LLMService>;

// Mock the entire langchain/agents module
const mockCreateToolCallingAgent = jest.fn();
const mockAgentExecutor = jest.fn().mockImplementation(() => ({
  invoke: jest.fn().mockResolvedValue({
    output: 'Evaluation completed successfully',
    intermediateSteps: [
      {
        action: { tool: 'product_spec_generator' },
        observation: JSON.stringify({
          productVision: 'Test product vision',
          objectives: ['Test objective'],
          targetAudience: ['Test audience'],
          features: [
            {
              name: 'Test Feature',
              description: 'Test description',
              priority: 'high',
              complexity: 'medium',
            },
          ],
          personas: [],
          successMetrics: [],
          competitiveAnalysis: [],
          roadmap: [],
        }),
      },
      {
        action: { tool: 'technical_spec_generator' },
        observation: JSON.stringify({
          architecture: 'Test architecture',
          technologyStack: {
            frontend: ['React'],
            backend: ['Node.js'],
            database: ['PostgreSQL'],
            infrastructure: [],
            thirdPartyServices: [],
          },
          databaseDesign: { type: '', schema: '', relationships: [] },
          apiSpecification: { architecture: '', endpoints: [], authentication: '', documentation: '' },
          securityRequirements: [],
          performanceRequirements: [],
          infrastructureRequirements: [],
          deploymentStrategy: '',
        }),
      },
      {
        action: { tool: 'effort_estimator' },
        observation: JSON.stringify({
          totalEstimate: { optimistic: 100, realistic: 150, pessimistic: 200, unit: 'hours' },
          featureBreakdown: [],
          resourceRequirements: [],
          timeline: { phases: [], milestones: [], criticalPath: [] },
          riskAssessment: [],
          costBreakdown: { development: 50000, infrastructure: 0, thirdPartyServices: 0, maintenance: 0, total: 50000, currency: 'USD' },
        }),
      },
      {
        action: { tool: 'presentation_generator' },
        observation: JSON.stringify({
          title: 'Test Project - Presentation',
          slides: [],
          speakerNotes: [],
        }),
      },
      {
        action: { tool: 'sheets_integrator' },
        observation: JSON.stringify({
          sheetId: 'test-sheet-id',
          sheetUrl: 'https://docs.google.com/spreadsheets/d/test-sheet-id/edit',
          recordId: 'test-record-id',
          createdAt: '2024-01-01T00:00:00Z',
          status: 'created',
        }),
      },
    ],
  }),
}));

// Mock the imports from langchain/agents
jest.mock('langchain/agents', () => ({
  createToolCallingAgent: mockCreateToolCallingAgent,
  AgentExecutor: mockAgentExecutor,
}));

describe('ProjectEvaluationAgent', () => {
  let agent: ProjectEvaluationAgent;

  beforeEach(() => {
    jest.clearAllMocks();
    
    mockLLMService.getInstance.mockReturnValue({
      getLLM: () => ({
        modelName: 'test-model',
        invoke: jest.fn(),
      }),
      testConnection: jest.fn().mockResolvedValue(true),
    } as any);

    mockCreateToolCallingAgent.mockReturnValue({});
    agent = new ProjectEvaluationAgent();
  });

  describe('Constructor', () => {
    it('should initialize agent with all required tools', () => {
      expect(agent).toBeInstanceOf(ProjectEvaluationAgent);
      expect(mockLLMService.getInstance).toHaveBeenCalled();
      expect(mockCreateToolCallingAgent).toHaveBeenCalled();
      expect(mockAgentExecutor).toHaveBeenCalled();
    });
  });

  describe('evaluateProject', () => {
    const mockRequirements: ProjectRequirements = {
      description: 'Build a modern e-commerce platform with user authentication and product catalog',
      projectName: 'E-commerce Platform',
      projectType: 'Web Application',
      constraints: ['Budget under $100k', 'Timeline: 6 months'],
      targetAudience: 'Online shoppers and business owners',
      businessObjectives: ['Increase online sales', 'Improve user experience'],
    };

    it('should successfully evaluate a project with complete workflow', async () => {
      const result = await agent.evaluateProject(mockRequirements);

      expect(result).toBeDefined();
      expect(result.projectRequirements).toEqual(mockRequirements);
      expect(result.metadata.evaluationId).toMatch(/^eval_\d+_[a-z0-9]+$/);
      expect(result.metadata.timestamp).toBeDefined();
      expect(result.metadata.processingTime).toBeGreaterThan(0);
      expect(result.metadata.llmModel).toBe('test-model');

      expect(result.productSpecification.productVision).toBe('Test product vision');
      expect(result.technicalSpecification.architecture).toBe('Test architecture');
      expect(result.effortEstimation.totalEstimate.realistic).toBe(150);
      expect(result.presentationSlides.title).toBe('Test Project - Presentation');
      expect(result.googleSheetsRecord.sheetId).toBe('test-sheet-id');
    });

    it('should handle agent execution errors gracefully', async () => {
      const mockExecutor = mockAgentExecutor.mock.instances[0];
      mockExecutor.invoke = jest.fn().mockRejectedValue(new Error('Agent execution failed'));

      const result = await agent.evaluateProject(mockRequirements);

      expect(result).toBeDefined();
      expect(result.metadata.errors).toContain('Agent execution failed');
      expect(result.projectRequirements).toEqual(mockRequirements);

      expect(result.productSpecification.productVision).toBe('');
      expect(result.technicalSpecification.architecture).toBe('');
      expect(result.effortEstimation.totalEstimate.realistic).toBe(0);
    });

    it('should handle partial tool failures', async () => {
      const mockExecutor = mockAgentExecutor.mock.instances[0];
      mockExecutor.invoke = jest.fn().mockResolvedValue({
        output: 'Partial completion',
        intermediateSteps: [
          {
            action: { tool: 'product_spec_generator' },
            observation: JSON.stringify({
              productVision: 'Successful product spec',
              objectives: [],
              targetAudience: [],
              features: [],
              personas: [],
              successMetrics: [],
              competitiveAnalysis: [],
              roadmap: [],
            }),
          },
          {
            action: { tool: 'technical_spec_generator' },
            observation: 'Invalid JSON response',
          },
        ],
      });

      const result = await agent.evaluateProject(mockRequirements);

      expect(result.productSpecification.productVision).toBe('Successful product spec');
      expect(result.technicalSpecification.architecture).toBe(''); // Should use empty fallback
      expect(result.metadata.errors.length).toBeGreaterThan(0);
    });

    it('should generate unique evaluation IDs', async () => {
      const result1 = await agent.evaluateProject(mockRequirements);
      const result2 = await agent.evaluateProject(mockRequirements);

      expect(result1.metadata.evaluationId).not.toBe(result2.metadata.evaluationId);
      expect(result1.metadata.evaluationId).toMatch(/^eval_\d+_[a-z0-9]+$/);
      expect(result2.metadata.evaluationId).toMatch(/^eval_\d+_[a-z0-9]+$/);
    });

    it('should track processing time accurately', async () => {
      const startTime = Date.now();
      const result = await agent.evaluateProject(mockRequirements);
      const endTime = Date.now();

      expect(result.metadata.processingTime).toBeGreaterThan(0);
      expect(result.metadata.processingTime).toBeLessThan(endTime - startTime + 100); // Allow small buffer
    });

    it('should record all tools used in metadata', async () => {
      const result = await agent.evaluateProject(mockRequirements);

      expect(result.metadata.toolsUsed).toContain('productSpec');
      expect(result.metadata.toolsUsed).toContain('technicalSpec');
      expect(result.metadata.toolsUsed).toContain('estimation');
      expect(result.metadata.toolsUsed).toContain('slides');
      expect(result.metadata.toolsUsed).toContain('sheetsRecord');
    });
  });
});