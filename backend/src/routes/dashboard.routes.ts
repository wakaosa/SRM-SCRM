import { Router } from 'express';
import { getDashboardSummary, getKPIs } from '../controllers/dashboard.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/summary', getDashboardSummary);
router.get('/kpis', getKPIs);

export default router;
