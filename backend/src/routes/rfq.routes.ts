import { Router } from 'express';
import {
  getAllRFQs,
  getRFQById,
  createRFQ,
  updateRFQStatus,
  createRFQResponse
} from '../controllers/rfq.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/', getAllRFQs);
router.get('/:id', getRFQById);
router.post('/', createRFQ);
router.patch('/:id/status', updateRFQStatus);
router.post('/responses', createRFQResponse);

export default router;
