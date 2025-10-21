import { Router } from 'express';
import {
  getAllRiskAssessments,
  createRiskAssessment,
  getRiskDashboard
} from '../controllers/risk.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/', getAllRiskAssessments);
router.post('/', createRiskAssessment);
router.get('/dashboard', getRiskDashboard);

export default router;
