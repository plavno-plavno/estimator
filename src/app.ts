import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import { ConfigManager } from './services/config';
import { Logger } from './services/logger';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import evaluationRoutes from './routes/evaluation';
import swaggerConfig from '../swagger.config';

export function createApp(): express.Application {
  const app = express();

  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https:"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", "data:", "https:"],
      },
    },
  }));

  app.use(cors({
    origin: ConfigManager.isDevelopment ? '*' : process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-API-Key'],
    credentials: true,
  }));

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  app.use((req, res, next) => {
    Logger.info('API Request', {
      method: req.method,
      path: req.path,
      userAgent: req.get('User-Agent'),
      ip: req.ip,
      contentLength: req.get('Content-Length'),
    });
    next();
  });

  const specs = swaggerJsdoc(swaggerConfig);
  
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs, {
    explorer: true,
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'Automated Project Evaluator API',
    swaggerOptions: {
      persistAuthorization: true,
      displayRequestDuration: true,
      docExpansion: 'none',
      filter: true,
      showExtensions: true,
      showCommonExtensions: true,
      tryItOutEnabled: true,
    },
  }));

  app.get('/api-docs.json', (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(specs);
  });

  app.get('/', (req, res) => {
    res.json({
      name: 'Automated Project Evaluator API',
      version: '1.0.0',
      description: 'AI-powered project evaluation system using LangChain.js agents',
      documentation: '/api-docs',
      health: '/api/health',
      timestamp: new Date().toISOString(),
      environment: ConfigManager.server.nodeEnv,
    });
  });

  app.use('/api', evaluationRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

/**
 * @swagger
 * components:
 *   schemas:
 *     EvaluationResult:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         data:
 *           type: object
 *           properties:
 *             projectRequirements:
 *               $ref: '#/components/schemas/ProjectRequirements'
 *             productSpecification:
 *               $ref: '#/components/schemas/ProductSpecification'
 *             technicalSpecification:
 *               $ref: '#/components/schemas/TechnicalSpecification'
 *             effortEstimation:
 *               $ref: '#/components/schemas/EffortEstimation'
 *             presentationSlides:
 *               $ref: '#/components/schemas/PresentationSlides'
 *             googleSheetsRecord:
 *               $ref: '#/components/schemas/GoogleSheetsRecord'
 *             metadata:
 *               $ref: '#/components/schemas/EvaluationMetadata'
 *         metadata:
 *           type: object
 *           properties:
 *             processingTime:
 *               type: integer
 *               description: Processing time in milliseconds
 *             timestamp:
 *               type: string
 *               format: date-time
 *             version:
 *               type: string
 *               example: "1.0.0"
 * 
 *     ProjectRequirements:
 *       type: object
 *       properties:
 *         description:
 *           type: string
 *         projectName:
 *           type: string
 *         projectType:
 *           type: string
 *         constraints:
 *           type: array
 *           items:
 *             type: string
 *         targetAudience:
 *           type: string
 *         businessObjectives:
 *           type: array
 *           items:
 *             type: string
 *
 *     ProductSpecification:
 *       type: object
 *       properties:
 *         productVision:
 *           type: string
 *         objectives:
 *           type: array
 *           items:
 *             type: string
 *         targetAudience:
 *           type: array
 *           items:
 *             type: string
 *         features:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/Feature'
 *         personas:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/UserPersona'
 *         successMetrics:
 *           type: array
 *           items:
 *             type: string
 *         competitiveAnalysis:
 *           type: array
 *           items:
 *             type: string
 *         roadmap:
 *           type: array
 *           items:
 *             type: string
 *
 *     Feature:
 *       type: object
 *       properties:
 *         name:
 *           type: string
 *         description:
 *           type: string
 *         priority:
 *           type: string
 *           enum: [high, medium, low]
 *         complexity:
 *           type: string
 *           enum: [simple, medium, complex]
 *
 *     UserPersona:
 *       type: object
 *       properties:
 *         name:
 *           type: string
 *         description:
 *           type: string
 *         goals:
 *           type: array
 *           items:
 *             type: string
 *         painPoints:
 *           type: array
 *           items:
 *             type: string
 *
 *     TechnicalSpecification:
 *       type: object
 *       properties:
 *         architecture:
 *           type: string
 *         technologyStack:
 *           $ref: '#/components/schemas/TechnologyStack'
 *         databaseDesign:
 *           $ref: '#/components/schemas/DatabaseDesign'
 *         apiSpecification:
 *           $ref: '#/components/schemas/APISpecification'
 *         securityRequirements:
 *           type: array
 *           items:
 *             type: string
 *         performanceRequirements:
 *           type: array
 *           items:
 *             type: string
 *         infrastructureRequirements:
 *           type: array
 *           items:
 *             type: string
 *         deploymentStrategy:
 *           type: string
 *
 *     TechnologyStack:
 *       type: object
 *       properties:
 *         frontend:
 *           type: array
 *           items:
 *             type: string
 *         backend:
 *           type: array
 *           items:
 *             type: string
 *         database:
 *           type: array
 *           items:
 *             type: string
 *         infrastructure:
 *           type: array
 *           items:
 *             type: string
 *         thirdPartyServices:
 *           type: array
 *           items:
 *             type: string
 *
 *     DatabaseDesign:
 *       type: object
 *       properties:
 *         type:
 *           type: string
 *         schema:
 *           type: string
 *         relationships:
 *           type: array
 *           items:
 *             type: string
 *
 *     APISpecification:
 *       type: object
 *       properties:
 *         architecture:
 *           type: string
 *         endpoints:
 *           type: array
 *           items:
 *             type: string
 *         authentication:
 *           type: string
 *         documentation:
 *           type: string
 *
 *     EffortEstimation:
 *       type: object
 *       properties:
 *         totalEstimate:
 *           $ref: '#/components/schemas/TimeEstimate'
 *         featureBreakdown:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/FeatureEstimate'
 *         resourceRequirements:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/ResourceRequirement'
 *         timeline:
 *           $ref: '#/components/schemas/ProjectTimeline'
 *         riskAssessment:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/Risk'
 *         costBreakdown:
 *           $ref: '#/components/schemas/CostBreakdown'
 *
 *     TimeEstimate:
 *       type: object
 *       properties:
 *         optimistic:
 *           type: number
 *         realistic:
 *           type: number
 *         pessimistic:
 *           type: number
 *         unit:
 *           type: string
 *           example: "hours"
 *
 *     FeatureEstimate:
 *       type: object
 *       properties:
 *         feature:
 *           type: string
 *         estimate:
 *           $ref: '#/components/schemas/TimeEstimate'
 *         complexity:
 *           type: string
 *           enum: [simple, medium, complex]
 *         dependencies:
 *           type: array
 *           items:
 *             type: string
 *
 *     ResourceRequirement:
 *       type: object
 *       properties:
 *         role:
 *           type: string
 *         count:
 *           type: integer
 *         skillLevel:
 *           type: string
 *           enum: [junior, mid, senior]
 *         duration:
 *           $ref: '#/components/schemas/TimeEstimate'
 *
 *     ProjectTimeline:
 *       type: object
 *       properties:
 *         phases:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/ProjectPhase'
 *         milestones:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/Milestone'
 *         criticalPath:
 *           type: array
 *           items:
 *             type: string
 *
 *     ProjectPhase:
 *       type: object
 *       properties:
 *         name:
 *           type: string
 *         duration:
 *           $ref: '#/components/schemas/TimeEstimate'
 *         deliverables:
 *           type: array
 *           items:
 *             type: string
 *         dependencies:
 *           type: array
 *           items:
 *             type: string
 *
 *     Milestone:
 *       type: object
 *       properties:
 *         name:
 *           type: string
 *         date:
 *           type: string
 *           format: date
 *         deliverables:
 *           type: array
 *           items:
 *             type: string
 *
 *     Risk:
 *       type: object
 *       properties:
 *         description:
 *           type: string
 *         impact:
 *           type: string
 *           enum: [low, medium, high]
 *         probability:
 *           type: string
 *           enum: [low, medium, high]
 *         mitigation:
 *           type: string
 *
 *     CostBreakdown:
 *       type: object
 *       properties:
 *         development:
 *           type: number
 *         infrastructure:
 *           type: number
 *         thirdPartyServices:
 *           type: number
 *         maintenance:
 *           type: number
 *         total:
 *           type: number
 *         currency:
 *           type: string
 *           example: "USD"
 *
 *     PresentationSlides:
 *       type: object
 *       properties:
 *         title:
 *           type: string
 *         slides:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/Slide'
 *         speakerNotes:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/SpeakerNote'
 *
 *     Slide:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         title:
 *           type: string
 *         content:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/SlideContent'
 *         layout:
 *           type: string
 *           enum: [title, content, two-column, image, chart]
 *
 *     SlideContent:
 *       type: object
 *       properties:
 *         type:
 *           type: string
 *           enum: [text, bullet, image, chart, table]
 *         content:
 *           type: string
 *         formatting:
 *           type: object
 *
 *     SpeakerNote:
 *       type: object
 *       properties:
 *         slideId:
 *           type: string
 *         notes:
 *           type: string
 *
 *     GoogleSheetsRecord:
 *       type: object
 *       properties:
 *         sheetId:
 *           type: string
 *         sheetUrl:
 *           type: string
 *         recordId:
 *           type: string
 *         createdAt:
 *           type: string
 *           format: date-time
 *         status:
 *           type: string
 *           enum: [created, updated, error]
 *
 *     EvaluationMetadata:
 *       type: object
 *       properties:
 *         evaluationId:
 *           type: string
 *         timestamp:
 *           type: string
 *           format: date-time
 *         processingTime:
 *           type: number
 *           description: Processing time in milliseconds
 *         llmModel:
 *           type: string
 *         toolsUsed:
 *           type: array
 *           items:
 *             type: string
 *         errors:
 *           type: array
 *           items:
 *             type: string
 *
 *     ValidationError:
 *       type: object
 *       properties:
 *         error:
 *           type: string
 *           example: "Validation failed"
 *         details:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               field:
 *                 type: string
 *               message:
 *                 type: string
 *               code:
 *                 type: string
 *         timestamp:
 *           type: string
 *           format: date-time
 *
 *     ServerError:
 *       type: object
 *       properties:
 *         error:
 *           type: object
 *           properties:
 *             message:
 *               type: string
 *             code:
 *               type: string
 *             timestamp:
 *               type: string
 *               format: date-time
 *             path:
 *               type: string
 *             method:
 *               type: string
 *
 *     ServiceError:
 *       type: object
 *       properties:
 *         status:
 *           type: string
 *           example: "unhealthy"
 *         timestamp:
 *           type: string
 *           format: date-time
 *         error:
 *           type: string
 *         services:
 *           type: object
 *           properties:
 *             llm:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *             googleSheets:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 */