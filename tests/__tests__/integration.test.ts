import request from 'supertest';
import { createApp } from '../../src/app';
import { LLMService } from '../../src/services/llm';
import { ProjectEvaluationAgent } from '../../src/agents/ProjectEvaluationAgent';

jest.mock('../../src/services/llm');
jest.mock('../../src/agents/ProjectEvaluationAgent');
jest.mock('../../src/tools/SheetsTool');

const mockLLMService = LLMService as jest.MockedClass<typeof LLMService>;
const mockProjectEvaluationAgent = ProjectEvaluationAgent as jest.MockedClass<typeof ProjectEvaluationAgent>;

describe('Integration Tests', () => {
  let app: any;

  beforeAll(() => {
    app = createApp();
  });

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Mock LLM service
    mockLLMService.getInstance.mockReturnValue({
      getLLM: () => ({
        modelName: 'test-model',
        invoke: jest.fn().mockResolvedValue({ content: 'Test response' }),
      }),
      testConnection: jest.fn().mockResolvedValue(true),
    } as any);

    // Mock agent evaluation result
    const mockEvaluationResult = {
      projectRequirements: {
        description: 'Test project description',
        projectName: 'Test Project',
      },
      productSpecification: {
        productVision: 'Test product vision',
        objectives: ['Objective 1', 'Objective 2'],
        targetAudience: ['Target 1', 'Target 2'],
        features: [
          {
            name: 'Authentication',
            description: 'User login and registration',
            priority: 'high' as const,
            complexity: 'medium' as const,
          },
          {
            name: 'Dashboard',
            description: 'User dashboard with analytics',
            priority: 'medium' as const,
            complexity: 'complex' as const,
          },
        ],
        personas: [
          {
            name: 'Business Owner',
            description: 'Small business owner',
            goals: ['Increase sales', 'Manage inventory'],
            painPoints: ['Complex interfaces', 'Slow loading times'],
          },
        ],
        successMetrics: ['User retention > 80%', 'Page load time < 2s'],
        competitiveAnalysis: ['Competitor A has better UX', 'Competitor B lacks features'],
        roadmap: ['Phase 1: Core features', 'Phase 2: Advanced analytics'],
      },
      technicalSpecification: {
        architecture: 'Microservices with API Gateway and event-driven communication',
        technologyStack: {
          frontend: ['React', 'TypeScript', 'Tailwind CSS'],
          backend: ['Node.js', 'Express', 'TypeScript'],
          database: ['PostgreSQL', 'Redis'],
          infrastructure: ['AWS', 'Docker', 'Kubernetes'],
          thirdPartyServices: ['Stripe', 'SendGrid', 'Auth0'],
        },
        databaseDesign: {
          type: 'Relational (PostgreSQL) with Redis cache',
          schema: 'Users, Products, Orders, Analytics tables with proper indexing',
          relationships: ['Users -> Orders (1:many)', 'Orders -> Products (many:many)'],
        },
        apiSpecification: {
          architecture: 'RESTful API with GraphQL for complex queries',
          endpoints: ['/api/auth', '/api/users', '/api/products', '/api/orders'],
          authentication: 'JWT tokens with refresh mechanism',
          documentation: 'OpenAPI 3.0 with Swagger UI',
        },
        securityRequirements: [
          'HTTPS only with HSTS',
          'Input validation and sanitization',
          'SQL injection prevention',
          'Rate limiting',
          'CSRF protection',
        ],
        performanceRequirements: [
          'API response time < 200ms',
          'Support 1000 concurrent users',
          'Database query optimization',
          'CDN for static assets',
        ],
        infrastructureRequirements: [
          'Load balancer with auto-scaling',
          'Database replicas for read operations',
          'Monitoring and logging',
          'Backup and disaster recovery',
        ],
        deploymentStrategy: 'CI/CD pipeline with automated testing, staging environment, and blue-green deployment',
      },
      effortEstimation: {
        totalEstimate: {
          optimistic: 320,
          realistic: 480,
          pessimistic: 640,
          unit: 'hours',
        },
        featureBreakdown: [
          {
            feature: 'Authentication',
            estimate: {
              optimistic: 40,
              realistic: 60,
              pessimistic: 80,
              unit: 'hours',
            },
            complexity: 'medium' as const,
            dependencies: ['Database setup', 'Security framework'],
          },
          {
            feature: 'Dashboard',
            estimate: {
              optimistic: 80,
              realistic: 120,
              pessimistic: 160,
              unit: 'hours',
            },
            complexity: 'complex' as const,
            dependencies: ['Authentication', 'API integration'],
          },
        ],
        resourceRequirements: [
          {
            role: 'Frontend Developer',
            count: 2,
            skillLevel: 'mid' as const,
            duration: {
              optimistic: 160,
              realistic: 240,
              pessimistic: 320,
              unit: 'hours',
            },
          },
          {
            role: 'Backend Developer',
            count: 2,
            skillLevel: 'senior' as const,
            duration: {
              optimistic: 120,
              realistic: 180,
              pessimistic: 240,
              unit: 'hours',
            },
          },
        ],
        timeline: {
          phases: [
            {
              name: 'Planning & Architecture',
              duration: {
                optimistic: 1,
                realistic: 2,
                pessimistic: 3,
                unit: 'weeks',
              },
              deliverables: ['Technical specification', 'Architecture design'],
              dependencies: [],
            },
            {
              name: 'Core Development',
              duration: {
                optimistic: 8,
                realistic: 12,
                pessimistic: 16,
                unit: 'weeks',
              },
              deliverables: ['Authentication system', 'Core features'],
              dependencies: ['Planning & Architecture'],
            },
          ],
          milestones: [
            {
              name: 'MVP Release',
              date: '2024-06-15',
              deliverables: ['Core functionality', 'Basic testing completed'],
            },
            {
              name: 'Production Release',
              date: '2024-08-30',
              deliverables: ['Full feature set', 'Performance optimization'],
            },
          ],
          criticalPath: ['Planning', 'Authentication', 'Core Features', 'Testing', 'Deployment'],
        },
        riskAssessment: [
          {
            description: 'Third-party API integration complexity',
            impact: 'high' as const,
            probability: 'medium' as const,
            mitigation: 'Early integration testing and fallback options',
          },
          {
            description: 'Team scaling challenges',
            impact: 'medium' as const,
            probability: 'low' as const,
            mitigation: 'Structured onboarding and documentation',
          },
        ],
        costBreakdown: {
          development: 96000,
          infrastructure: 12000,
          thirdPartyServices: 6000,
          maintenance: 24000,
          total: 138000,
          currency: 'USD',
        },
      },
      presentationSlides: {
        title: 'Test Project - Project Proposal',
        slides: [
          {
            id: 'slide_1',
            title: 'Executive Summary',
            content: [
              {
                type: 'text' as const,
                content: 'Comprehensive project evaluation for Test Project',
              },
              {
                type: 'bullet' as const,
                content: 'Modern web application with advanced features',
              },
            ],
            layout: 'content' as const,
          },
        ],
        speakerNotes: [
          {
            slideId: 'slide_1',
            notes: 'Introduce the project scope and key value propositions',
          },
        ],
      },
      googleSheetsRecord: {
        sheetId: 'test-sheet-123',
        sheetUrl: 'https://docs.google.com/spreadsheets/d/test-sheet-123/edit',
        recordId: 'eval_test_123',
        createdAt: '2024-01-15T10:30:00Z',
        status: 'created' as const,
      },
      metadata: {
        evaluationId: 'eval_test_123',
        timestamp: '2024-01-15T10:30:00Z',
        processingTime: 5000,
        llmModel: 'anthropic/claude-3-sonnet',
        toolsUsed: ['ProductSpecTool', 'TechnicalSpecTool', 'EstimateTool', 'SlidesTool', 'SheetsTool'],
        errors: [],
      },
    };

    mockProjectEvaluationAgent.prototype.evaluateProject = jest.fn().mockResolvedValue(mockEvaluationResult);
  });

  describe('Complete Project Evaluation Workflow', () => {
    const fullEvaluationRequest = {
      requirements: {
        description: 'Build a comprehensive e-commerce platform with user management, product catalog, shopping cart, payment processing, order management, and analytics dashboard. The platform should support multi-vendor capabilities, real-time inventory tracking, and mobile-responsive design.',
        projectName: 'Advanced E-commerce Platform',
        projectType: 'Web Application',
        constraints: [
          'Budget: $150,000 maximum',
          'Timeline: 6 months to MVP',
          'Must support 10,000 concurrent users',
          'GDPR compliance required',
        ],
        targetAudience: 'Online retailers and their customers',
        businessObjectives: [
          'Increase online sales by 40%',
          'Reduce cart abandonment by 25%',
          'Improve customer retention by 30%',
          'Enable multi-vendor marketplace',
        ],
      },
      options: {
        audienceType: 'mixed' as const,
        teamSize: 6,
        timelineConstraints: 'Hard deadline for holiday season launch',
        sheetId: 'custom-sheet-id',
      },
    };

    it('should complete full evaluation workflow successfully', async () => {
      const response = await request(app)
        .post('/api/evaluate')
        .send(fullEvaluationRequest)
        .expect(200);

      // Verify response structure
      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
      expect(response.body.metadata).toBeDefined();
      expect(response.body.metadata.processingTime).toBeGreaterThan(0);

      // Verify all evaluation components are present
      const { data } = response.body;
      expect(data.projectRequirements).toBeDefined();
      expect(data.productSpecification).toBeDefined();
      expect(data.technicalSpecification).toBeDefined();
      expect(data.effortEstimation).toBeDefined();
      expect(data.presentationSlides).toBeDefined();
      expect(data.googleSheetsRecord).toBeDefined();
      expect(data.metadata).toBeDefined();

      // Verify product specification details
      expect(data.productSpecification.features).toHaveLength(2);
      expect(data.productSpecification.personas).toHaveLength(1);
      expect(data.productSpecification.successMetrics.length).toBeGreaterThan(0);

      // Verify technical specification
      expect(data.technicalSpecification.technologyStack.frontend).toContain('React');
      expect(data.technicalSpecification.technologyStack.backend).toContain('Node.js');
      expect(data.technicalSpecification.securityRequirements.length).toBeGreaterThan(0);

      // Verify effort estimation
      expect(data.effortEstimation.totalEstimate.realistic).toBe(480);
      expect(data.effortEstimation.costBreakdown.total).toBe(138000);
      expect(data.effortEstimation.featureBreakdown).toHaveLength(2);
      expect(data.effortEstimation.resourceRequirements).toHaveLength(2);

      // Verify presentation slides
      expect(data.presentationSlides.title).toContain('Test Project');
      expect(data.presentationSlides.slides).toHaveLength(1);
      expect(data.presentationSlides.speakerNotes).toHaveLength(1);

      // Verify Google Sheets integration
      expect(data.googleSheetsRecord.sheetUrl).toContain('spreadsheets');
      expect(data.googleSheetsRecord.status).toBe('created');

      // Verify metadata
      expect(data.metadata.evaluationId).toMatch(/^eval_/);
      expect(data.metadata.toolsUsed).toHaveLength(5);
      expect(data.metadata.errors).toHaveLength(0);
    });

    it('should handle complex requirements with multiple constraints', async () => {
      const complexRequest = {
        ...fullEvaluationRequest,
        requirements: {
          ...fullEvaluationRequest.requirements,
          constraints: [
            'Must integrate with existing ERP system',
            'PCI DSS compliance required',
            'Multi-language support (EN, ES, FR)',
            'Offline capability for mobile app',
            'AI-powered recommendation engine',
          ],
        },
      };

      const response = await request(app)
        .post('/api/evaluate')
        .send(complexRequest)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.technicalSpecification.securityRequirements.length).toBeGreaterThan(0);
      expect(response.body.data.effortEstimation.riskAssessment.length).toBeGreaterThan(0);
    });

    it('should adjust recommendations based on team size', async () => {
      const smallTeamRequest = {
        ...fullEvaluationRequest,
        options: {
          ...fullEvaluationRequest.options,
          teamSize: 2,
        },
      };

      const response = await request(app)
        .post('/api/evaluate')
        .send(smallTeamRequest)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.effortEstimation.resourceRequirements).toBeDefined();
    });

    it('should customize presentation for different audience types', async () => {
      const technicalAudienceRequest = {
        ...fullEvaluationRequest,
        options: {
          ...fullEvaluationRequest.options,
          audienceType: 'technical' as const,
        },
      };

      const response = await request(app)
        .post('/api/evaluate')
        .send(technicalAudienceRequest)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.presentationSlides.slides).toBeDefined();
    });
  });

  describe('Error Handling and Recovery', () => {
    it('should handle agent failures gracefully', async () => {
      mockProjectEvaluationAgent.prototype.evaluateProject = jest.fn()
        .mockRejectedValue(new Error('Agent processing failed'));

      const response = await request(app)
        .post('/api/evaluate')
        .send({
          requirements: {
            description: 'Simple web application',
          },
        })
        .expect(500);

      expect(response.body.error).toBeDefined();
      expect(response.body.error.code).toBe('INTERNAL_SERVER_ERROR');
    });

    it('should handle partial tool failures', async () => {
      const partialFailureResult = {
        projectRequirements: {
          description: 'Test description',
        },
        productSpecification: { productVision: 'Test vision', objectives: [], targetAudience: [], features: [], personas: [], successMetrics: [], competitiveAnalysis: [], roadmap: [] },
        technicalSpecification: { architecture: '', technologyStack: { frontend: [], backend: [], database: [], infrastructure: [], thirdPartyServices: [] }, databaseDesign: { type: '', schema: '', relationships: [] }, apiSpecification: { architecture: '', endpoints: [], authentication: '', documentation: '' }, securityRequirements: [], performanceRequirements: [], infrastructureRequirements: [], deploymentStrategy: '' },
        effortEstimation: { totalEstimate: { optimistic: 0, realistic: 0, pessimistic: 0, unit: 'hours' }, featureBreakdown: [], resourceRequirements: [], timeline: { phases: [], milestones: [], criticalPath: [] }, riskAssessment: [], costBreakdown: { development: 0, infrastructure: 0, thirdPartyServices: 0, maintenance: 0, total: 0, currency: 'USD' } },
        presentationSlides: { title: 'Project Evaluation', slides: [], speakerNotes: [] },
        googleSheetsRecord: { sheetId: '', sheetUrl: '', recordId: '', createdAt: '', status: 'error' as const },
        metadata: {
          evaluationId: 'eval_partial_fail',
          timestamp: new Date().toISOString(),
          processingTime: 1000,
          llmModel: 'test-model',
          toolsUsed: ['ProductSpecTool'],
          errors: ['TechnicalSpecTool failed', 'SheetsTool failed'],
        },
      };

      mockProjectEvaluationAgent.prototype.evaluateProject = jest.fn()
        .mockResolvedValue(partialFailureResult);

      const response = await request(app)
        .post('/api/evaluate')
        .send({
          requirements: {
            description: 'Test project with partial failures',
          },
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.metadata.errors).toHaveLength(2);
      expect(response.body.data.googleSheetsRecord.status).toBe('error');
    });
  });

  describe('Performance and Scalability', () => {
    it('should complete evaluation within reasonable time', async () => {
      const startTime = Date.now();
      
      const response = await request(app)
        .post('/api/evaluate')
        .send({
          requirements: {
            description: 'Performance test project evaluation',
          },
        })
        .expect(200);

      const processingTime = Date.now() - startTime;
      
      expect(response.body.success).toBe(true);
      expect(processingTime).toBeLessThan(10000); // Should complete within 10 seconds
      expect(response.body.metadata.processingTime).toBeGreaterThan(0);
    });

    it('should handle concurrent requests', async () => {
      const requests = Array(3).fill(null).map((_, index) => 
        request(app)
          .post('/api/evaluate')
          .send({
            requirements: {
              description: `Concurrent test project ${index + 1}`,
            },
          })
      );

      const responses = await Promise.all(requests);

      responses.forEach((response, index) => {
        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data.metadata.evaluationId).toBeDefined();
      });

      // Ensure unique evaluation IDs
      const evaluationIds = responses.map(r => r.body.data.metadata.evaluationId);
      const uniqueIds = new Set(evaluationIds);
      expect(uniqueIds.size).toBe(3);
    });
  });
});