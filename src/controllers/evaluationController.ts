import { Request, Response } from 'express';
import { ProjectEvaluationAgent } from '../agents/ProjectEvaluationAgent';
import { Logger } from '../services/logger';
import { LLMService } from '../services/llm';
import { InternalServerError, ServiceUnavailableError } from '../middleware/errorHandler';
import { ProjectRequirements, EvaluationResult } from '../types';

export class EvaluationController {
  private agent: ProjectEvaluationAgent;

  constructor() {
    this.agent = new ProjectEvaluationAgent();
  }

  /**
   * @swagger
   * /api/evaluate:
   *   post:
   *     summary: Evaluate a project and generate comprehensive specifications
   *     description: Accepts project requirements and returns detailed product specs, technical architecture, effort estimation, presentation slides, and saves results to Google Sheets
   *     tags:
   *       - Evaluation
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - requirements
   *             properties:
   *               requirements:
   *                 type: object
   *                 required:
   *                   - description
   *                 properties:
   *                   description:
   *                     type: string
   *                     minLength: 10
   *                     description: Detailed description of the project requirements
   *                     example: "Build a modern e-commerce platform with user authentication, product catalog, shopping cart, and payment integration"
   *                   projectName:
   *                     type: string
   *                     description: Name of the project
   *                     example: "E-commerce Platform"
   *                   projectType:
   *                     type: string
   *                     description: Type of project
   *                     example: "Web Application"
   *                   constraints:
   *                     type: array
   *                     items:
   *                       type: string
   *                     description: Any constraints or limitations
   *                     example: ["Must support 10,000 concurrent users", "Budget under $100k"]
   *                   targetAudience:
   *                     type: string
   *                     description: Target audience description
   *                     example: "Online shoppers aged 25-45"
   *                   businessObjectives:
   *                     type: array
   *                     items:
   *                       type: string
   *                     description: Business objectives and goals
   *                     example: ["Increase online sales by 50%", "Reduce cart abandonment rate"]
   *               options:
   *                 type: object
   *                 properties:
   *                   audienceType:
   *                     type: string
   *                     enum: [technical, business, mixed]
   *                     description: Target audience for presentation slides
   *                     default: mixed
   *                   teamSize:
   *                     type: integer
   *                     minimum: 1
   *                     maximum: 50
   *                     description: Expected team size for development
   *                   timelineConstraints:
   *                     type: string
   *                     description: Any timeline constraints or deadlines
   *                   sheetId:
   *                     type: string
   *                     description: Google Sheets ID to save results (optional)
   *     responses:
   *       200:
   *         description: Project evaluation completed successfully
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/EvaluationResult'
   *       400:
   *         description: Invalid request parameters
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ValidationError'
   *       500:
   *         description: Internal server error
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ServerError'
   *       503:
   *         description: Service temporarily unavailable
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ServiceError'
   */
  async evaluateProject(req: Request, res: Response): Promise<void> {
    const startTime = Date.now();
    
    Logger.info('EvaluationController: Starting project evaluation', {
      projectName: req.body.requirements?.projectName,
      hasOptions: !!req.body.options,
      userAgent: req.get('User-Agent'),
      ip: req.ip,
    });

    try {
      const { requirements, options = {} } = req.body;
      
      const evaluationResult = await this.agent.evaluateProject(requirements as ProjectRequirements);
      
      const processingTime = Date.now() - startTime;
      
      Logger.info('EvaluationController: Project evaluation completed', {
        evaluationId: evaluationResult.metadata.evaluationId,
        processingTime,
        toolsUsed: evaluationResult.metadata.toolsUsed,
        hasErrors: evaluationResult.metadata.errors.length > 0,
      });

      res.status(200).json({
        success: true,
        data: evaluationResult,
        metadata: {
          processingTime,
          timestamp: new Date().toISOString(),
          version: '1.0.0',
        },
      });

    } catch (error) {
      Logger.error('EvaluationController: Error during evaluation', error, {
        processingTime: Date.now() - startTime,
        projectName: req.body.requirements?.projectName,
      });

      if (error instanceof Error && error.message.includes('rate limit')) {
        throw new ServiceUnavailableError('API rate limit exceeded. Please try again later.');
      }

      if (error instanceof Error && error.message.includes('timeout')) {
        throw new ServiceUnavailableError('Request timeout. The evaluation is taking longer than expected.');
      }

      throw new InternalServerError('Failed to complete project evaluation', {
        originalError: error instanceof Error ? error.message : 'Unknown error',
        processingTime: Date.now() - startTime,
      });
    }
  }

  /**
   * @swagger
   * /api/health:
   *   get:
   *     summary: Check service health and connectivity
   *     description: Returns the health status of the service including LLM connectivity and system information
   *     tags:
   *       - Health
   *     responses:
   *       200:
   *         description: Service is healthy
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 status:
   *                   type: string
   *                   example: "healthy"
   *                 timestamp:
   *                   type: string
   *                   format: date-time
   *                 version:
   *                   type: string
   *                   example: "1.0.0"
   *                 services:
   *                   type: object
   *                   properties:
   *                     llm:
   *                       type: object
   *                       properties:
   *                         status:
   *                           type: string
   *                           example: "connected"
   *                         model:
   *                           type: string
   *                           example: "anthropic/claude-3-sonnet"
   *                     database:
   *                       type: object
   *                       properties:
   *                         status:
   *                           type: string
   *                           example: "connected"
   *       503:
   *         description: Service is unhealthy
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ServiceError'
   */
  async healthCheck(req: Request, res: Response): Promise<void> {
    Logger.info('EvaluationController: Health check requested', {
      userAgent: req.get('User-Agent'),
      ip: req.ip,
    });

    try {
      const llmService = LLMService.getInstance();
      const llmHealthy = await llmService.testConnection();

      const health = {
        status: llmHealthy ? 'healthy' : 'degraded',
        timestamp: new Date().toISOString(),
        version: '1.0.0',
        services: {
          llm: {
            status: llmHealthy ? 'connected' : 'disconnected',
            model: llmService.getLLM().modelName || 'unknown',
          },
          googleSheets: {
            status: 'configured',
          },
        },
        uptime: process.uptime(),
        memory: process.memoryUsage(),
      };

      const statusCode = llmHealthy ? 200 : 503;
      
      Logger.info('EvaluationController: Health check completed', {
        status: health.status,
        llmHealthy,
      });

      res.status(statusCode).json(health);

    } catch (error) {
      Logger.error('EvaluationController: Health check failed', error);

      res.status(503).json({
        status: 'unhealthy',
        timestamp: new Date().toISOString(),
        error: 'Health check failed',
        services: {
          llm: { status: 'unknown' },
          googleSheets: { status: 'unknown' },
        },
      });
    }
  }

  /**
   * @swagger
   * /api/evaluate/{evaluationId}:
   *   get:
   *     summary: Get evaluation result by ID
   *     description: Retrieves a previously completed evaluation by its ID (placeholder for future implementation)
   *     tags:
   *       - Evaluation
   *     parameters:
   *       - in: path
   *         name: evaluationId
   *         required: true
   *         description: The evaluation ID
   *         schema:
   *           type: string
   *     responses:
   *       200:
   *         description: Evaluation found
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/EvaluationResult'
   *       404:
   *         description: Evaluation not found
   *       501:
   *         description: Not implemented
   */
  async getEvaluation(req: Request, res: Response): Promise<void> {
    const { evaluationId } = req.params;
    
    Logger.info('EvaluationController: Get evaluation requested', { evaluationId });

    res.status(501).json({
      error: 'Not implemented',
      message: 'Evaluation retrieval is not yet implemented. Results are saved to Google Sheets.',
      evaluationId,
      suggestion: 'Check the Google Sheets URL provided in the evaluation response.',
    });
  }
}