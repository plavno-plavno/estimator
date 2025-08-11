import { Router } from 'express';
import { EvaluationController } from '../controllers/evaluationController';
import { validateRequest } from '../middleware/validation';
import { asyncHandler } from '../middleware/errorHandler';
import { EvaluationRequestSchema } from '../middleware/validation';

const router = Router();
const evaluationController = new EvaluationController();

router.post(
  '/evaluate',
  validateRequest(EvaluationRequestSchema),
  asyncHandler(evaluationController.evaluateProject.bind(evaluationController))
);

router.get(
  '/health',
  asyncHandler(evaluationController.healthCheck.bind(evaluationController))
);

router.get(
  '/evaluate/:evaluationId',
  asyncHandler(evaluationController.getEvaluation.bind(evaluationController))
);

export default router;