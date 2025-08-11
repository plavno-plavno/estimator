import request from 'supertest';
import { createApp } from '../../src/app';
import { LLMService } from '../../src/services/llm';

jest.mock('../../src/services/llm');
jest.mock('../../src/tools/SheetsTool');

const mockLLMService = LLMService as jest.MockedClass<typeof LLMService>;

describe('API Endpoints', () => {
  let app: any;

  beforeAll(() => {
    app = createApp();
  });

  beforeEach(() => {
    jest.clearAllMocks();
    
    mockLLMService.getInstance.mockReturnValue({
      getLLM: () => ({
        modelName: 'test-model',
        invoke: jest.fn().mockResolvedValue({
          content: JSON.stringify({
            productVision: 'Test product vision',
            features: [{ name: 'Test Feature', description: 'Test description', priority: 'high', complexity: 'medium' }],
          }),
        }),
      }),
      testConnection: jest.fn().mockResolvedValue(true),
    } as any);
  });

  describe('GET /', () => {
    it('should return API information', async () => {
      const response = await request(app)
        .get('/')
        .expect(200);

      expect(response.body).toMatchObject({
        name: 'Automated Project Evaluator API',
        version: '1.0.0',
        documentation: '/api-docs',
        health: '/api/health',
      });
    });
  });

  describe('GET /api/health', () => {
    it('should return health status when services are healthy', async () => {
      const response = await request(app)
        .get('/api/health')
        .expect(200);

      expect(response.body).toMatchObject({
        status: 'healthy',
        services: {
          llm: {
            status: 'connected',
            model: 'test-model',
          },
          googleSheets: {
            status: 'configured',
          },
        },
      });
      expect(response.body.timestamp).toBeDefined();
      expect(response.body.uptime).toBeDefined();
    });

    it('should return degraded status when LLM is unhealthy', async () => {
      mockLLMService.getInstance().testConnection = jest.fn().mockResolvedValue(false);

      const response = await request(app)
        .get('/api/health')
        .expect(503);

      expect(response.body.status).toBe('degraded');
      expect(response.body.services.llm.status).toBe('disconnected');
    });
  });

  describe('POST /api/evaluate', () => {
    const validRequest = {
      requirements: {
        description: 'Build a modern web application with user authentication and dashboard',
        projectName: 'Test Project',
        projectType: 'Web Application',
        constraints: ['Budget under $50k'],
        targetAudience: 'Business users',
        businessObjectives: ['Improve efficiency', 'Reduce costs'],
      },
      options: {
        audienceType: 'business' as const,
        teamSize: 3,
        timelineConstraints: '3 months',
      },
    };

    it('should successfully evaluate a project with valid request', async () => {
      const response = await request(app)
        .post('/api/evaluate')
        .send(validRequest)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
      expect(response.body.data.metadata).toBeDefined();
      expect(response.body.data.metadata.evaluationId).toBeDefined();
      expect(response.body.metadata.processingTime).toBeDefined();
    });

    it('should return 400 for invalid request - missing description', async () => {
      const invalidRequest = {
        requirements: {
          projectName: 'Test Project',
        },
      };

      const response = await request(app)
        .post('/api/evaluate')
        .send(invalidRequest)
        .expect(400);

      expect(response.body.error).toBe('Validation failed');
      expect(response.body.details).toBeDefined();
      expect(response.body.details.some((detail: any) => detail.field === 'requirements.description')).toBe(true);
    });

    it('should return 400 for invalid request - description too short', async () => {
      const invalidRequest = {
        requirements: {
          description: 'Too short',
        },
      };

      const response = await request(app)
        .post('/api/evaluate')
        .send(invalidRequest)
        .expect(400);

      expect(response.body.error).toBe('Validation failed');
      expect(response.body.details).toBeDefined();
    });

    it('should return 400 for invalid options - teamSize out of range', async () => {
      const invalidRequest = {
        requirements: {
          description: 'Build a modern web application with user authentication',
        },
        options: {
          teamSize: 100, // exceeds maximum of 50
        },
      };

      const response = await request(app)
        .post('/api/evaluate')
        .send(invalidRequest)
        .expect(400);

      expect(response.body.error).toBe('Validation failed');
    });

    it('should handle LLM service errors gracefully', async () => {
      mockLLMService.getInstance().getLLM = () => {
        throw new Error('LLM service unavailable');
      };

      const response = await request(app)
        .post('/api/evaluate')
        .send(validRequest)
        .expect(500);

      expect(response.body.error).toBeDefined();
      expect(response.body.error.code).toBe('INTERNAL_SERVER_ERROR');
    });
  });

  describe('GET /api/evaluate/:evaluationId', () => {
    it('should return 501 for not implemented functionality', async () => {
      const response = await request(app)
        .get('/api/evaluate/test-evaluation-id')
        .expect(501);

      expect(response.body.error).toBe('Not implemented');
      expect(response.body.evaluationId).toBe('test-evaluation-id');
    });
  });

  describe('GET /api-docs', () => {
    it('should serve Swagger documentation', async () => {
      const response = await request(app)
        .get('/api-docs/')
        .expect(200);

      expect(response.text).toContain('Swagger UI');
    });
  });

  describe('GET /api-docs.json', () => {
    it('should return OpenAPI specification', async () => {
      const response = await request(app)
        .get('/api-docs.json')
        .expect(200);

      expect(response.body.openapi).toBe('3.0.0');
      expect(response.body.info.title).toBe('Automated Project Evaluation API');
    });
  });

  describe('404 Not Found', () => {
    it('should return 404 for non-existent routes', async () => {
      const response = await request(app)
        .get('/non-existent-route')
        .expect(404);

      expect(response.body.error).toBeDefined();
      expect(response.body.error.code).toBe('NOT_FOUND');
    });
  });
});