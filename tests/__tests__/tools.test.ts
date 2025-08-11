import { ProductSpecTool } from '../../src/tools/ProductSpecTool';
import { TechnicalSpecTool } from '../../src/tools/TechnicalSpecTool';
import { EstimateTool } from '../../src/tools/EstimateTool';
import { SlidesTool } from '../../src/tools/SlidesTool';
import { LLMService } from '../../src/services/llm';

jest.mock('../../src/services/llm');

const mockLLMService = LLMService as jest.MockedClass<typeof LLMService>;

describe('Tools', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    
    mockLLMService.getInstance.mockReturnValue({
      getLLM: () => ({
        invoke: jest.fn(),
      }),
    } as any);
  });

  describe('ProductSpecTool', () => {
    let tool: ProductSpecTool;

    beforeEach(() => {
      tool = new ProductSpecTool();
    });

    it('should have correct name and description', () => {
      expect(tool.name).toBe('product_spec_generator');
      expect(tool.description).toContain('product specifications');
    });

    it('should generate product specification from requirements', async () => {
      const mockResponse = {
        content: JSON.stringify({
          productVision: 'Innovative e-commerce platform',
          objectives: ['Increase sales', 'Improve user experience'],
          targetAudience: ['Online shoppers', 'Business owners'],
          features: [
            {
              name: 'User Authentication',
              description: 'Secure login and registration',
              priority: 'high',
              complexity: 'medium',
            },
          ],
          personas: [
            {
              name: 'Regular Shopper',
              description: 'Frequent online buyer',
              goals: ['Quick checkout', 'Product discovery'],
              painPoints: ['Slow loading', 'Complex navigation'],
            },
          ],
          successMetrics: ['Conversion rate', 'User retention'],
          competitiveAnalysis: ['Amazon has better search', 'Shopify has simpler checkout'],
          roadmap: ['Phase 1: Core features', 'Phase 2: Advanced features'],
        }),
      };

      mockLLMService.getInstance().getLLM().invoke = jest.fn().mockResolvedValue(mockResponse);

      const input = {
        requirements: {
          description: 'Build an e-commerce platform with user authentication',
          projectName: 'E-commerce Platform',
        },
      };

      const result = await tool._call(input);
      const parsed = JSON.parse(result);

      expect(parsed.productVision).toBe('Innovative e-commerce platform');
      expect(parsed.features).toHaveLength(1);
      expect(parsed.features[0].name).toBe('User Authentication');
      expect(parsed.personas).toHaveLength(1);
    });

    it('should handle LLM errors gracefully', async () => {
      mockLLMService.getInstance().getLLM().invoke = jest.fn().mockRejectedValue(new Error('LLM error'));

      const input = {
        requirements: {
          description: 'Build a simple web app',
        },
      };

      await expect(tool._call(input)).rejects.toThrow('LLM error');
    });
  });

  describe('TechnicalSpecTool', () => {
    let tool: TechnicalSpecTool;

    beforeEach(() => {
      tool = new TechnicalSpecTool();
    });

    it('should have correct name and description', () => {
      expect(tool.name).toBe('technical_spec_generator');
      expect(tool.description).toContain('technical specifications');
    });

    it('should generate technical specification', async () => {
      const mockResponse = {
        content: JSON.stringify({
          architecture: 'Microservices architecture with API Gateway',
          technologyStack: {
            frontend: ['React', 'TypeScript', 'Tailwind CSS'],
            backend: ['Node.js', 'Express.js', 'TypeScript'],
            database: ['PostgreSQL', 'Redis'],
            infrastructure: ['AWS', 'Docker', 'Kubernetes'],
            thirdPartyServices: ['Stripe', 'SendGrid'],
          },
          databaseDesign: {
            type: 'Relational (PostgreSQL)',
            schema: 'Users, Products, Orders, Payments tables',
            relationships: ['Users -> Orders (1:many)', 'Orders -> Products (many:many)'],
          },
          apiSpecification: {
            architecture: 'REST API',
            endpoints: ['/api/users', '/api/products', '/api/orders'],
            authentication: 'JWT tokens',
            documentation: 'OpenAPI 3.0 specification',
          },
          securityRequirements: ['HTTPS only', 'Input validation', 'SQL injection prevention'],
          performanceRequirements: ['Response time < 200ms', 'Support 1000 concurrent users'],
          infrastructureRequirements: ['Load balancer', 'CDN', 'Database replicas'],
          deploymentStrategy: 'CI/CD with automated testing and blue-green deployment',
        }),
      };

      mockLLMService.getInstance().getLLM().invoke = jest.fn().mockResolvedValue(mockResponse);

      const input = {
        productSpec: {
          productVision: 'E-commerce platform',
          features: [
            {
              name: 'User Authentication',
              description: 'Login system',
              priority: 'high' as const,
              complexity: 'medium' as const,
            },
          ],
        },
      };

      const result = await tool._call(input);
      const parsed = JSON.parse(result);

      expect(parsed.architecture).toBe('Microservices architecture with API Gateway');
      expect(parsed.technologyStack.frontend).toContain('React');
      expect(parsed.technologyStack.backend).toContain('Node.js');
    });
  });

  describe('EstimateTool', () => {
    let tool: EstimateTool;

    beforeEach(() => {
      tool = new EstimateTool();
    });

    it('should have correct name and description', () => {
      expect(tool.name).toBe('effort_estimator');
      expect(tool.description).toContain('effort estimation');
    });

    it('should generate effort estimation', async () => {
      const mockResponse = {
        content: JSON.stringify({
          totalEstimate: {
            optimistic: 120,
            realistic: 160,
            pessimistic: 220,
            unit: 'hours',
          },
          featureBreakdown: [
            {
              feature: 'User Authentication',
              estimate: {
                optimistic: 20,
                realistic: 30,
                pessimistic: 40,
                unit: 'hours',
              },
              complexity: 'medium',
              dependencies: ['Database setup'],
            },
          ],
          resourceRequirements: [
            {
              role: 'Frontend Developer',
              count: 1,
              skillLevel: 'mid',
              duration: {
                optimistic: 60,
                realistic: 80,
                pessimistic: 100,
                unit: 'hours',
              },
            },
          ],
          timeline: {
            phases: [
              {
                name: 'Planning & Setup',
                duration: {
                  optimistic: 1,
                  realistic: 1.5,
                  pessimistic: 2,
                  unit: 'weeks',
                },
                deliverables: ['Architecture design'],
                dependencies: [],
              },
            ],
            milestones: [
              {
                name: 'MVP Release',
                date: '2024-03-15',
                deliverables: ['Core features'],
              },
            ],
            criticalPath: ['Planning', 'Development', 'Testing'],
          },
          riskAssessment: [
            {
              description: 'Technology learning curve',
              impact: 'medium',
              probability: 'low',
              mitigation: 'Provide training',
            },
          ],
          costBreakdown: {
            development: 50000,
            infrastructure: 5000,
            thirdPartyServices: 2000,
            maintenance: 10000,
            total: 67000,
            currency: 'USD',
          },
        }),
      };

      mockLLMService.getInstance().getLLM().invoke = jest.fn().mockResolvedValue(mockResponse);

      const input = {
        productSpec: {
          features: [
            {
              name: 'User Authentication',
              description: 'Login system',
              priority: 'high' as const,
              complexity: 'medium' as const,
            },
          ],
        },
        technicalSpec: {
          architecture: 'Microservices',
          technologyStack: {
            frontend: ['React'],
            backend: ['Node.js'],
            database: ['PostgreSQL'],
          },
        },
      };

      const result = await tool._call(input);
      const parsed = JSON.parse(result);

      expect(parsed.totalEstimate.realistic).toBe(160);
      expect(parsed.featureBreakdown).toHaveLength(1);
      expect(parsed.costBreakdown.total).toBe(67000);
    });
  });

  describe('SlidesTool', () => {
    let tool: SlidesTool;

    beforeEach(() => {
      tool = new SlidesTool();
    });

    it('should have correct name and description', () => {
      expect(tool.name).toBe('presentation_generator');
      expect(tool.description).toContain('presentation slides');
    });

    it('should generate presentation slides', async () => {
      const mockResponse = {
        content: JSON.stringify({
          title: 'E-commerce Platform - Project Proposal',
          slides: [
            {
              id: 'slide_1',
              title: 'Project Overview',
              content: [
                {
                  type: 'text',
                  content: 'Modern e-commerce platform development',
                },
                {
                  type: 'bullet',
                  content: 'User authentication and management',
                },
              ],
              layout: 'content',
            },
          ],
          speakerNotes: [
            {
              slideId: 'slide_1',
              notes: 'Introduce the project and key objectives',
            },
          ],
        }),
      };

      mockLLMService.getInstance().getLLM().invoke = jest.fn().mockResolvedValue(mockResponse);

      const input = {
        projectName: 'E-commerce Platform',
        productSpec: {
          productVision: 'Modern e-commerce platform',
          features: [
            {
              name: 'User Authentication',
              description: 'Login system',
              priority: 'high' as const,
            },
          ],
        },
        technicalSpec: {
          architecture: 'Microservices',
          technologyStack: {
            frontend: ['React'],
            backend: ['Node.js'],
          },
        },
        estimation: {
          totalEstimate: {
            realistic: 160,
            unit: 'hours',
          },
          costBreakdown: {
            total: 67000,
            currency: 'USD',
          },
        },
      };

      const result = await tool._call(input);
      const parsed = JSON.parse(result);

      expect(parsed.title).toBe('E-commerce Platform - Project Proposal');
      expect(parsed.slides).toHaveLength(1);
      expect(parsed.slides[0].title).toBe('Project Overview');
      expect(parsed.speakerNotes).toHaveLength(1);
    });
  });
});