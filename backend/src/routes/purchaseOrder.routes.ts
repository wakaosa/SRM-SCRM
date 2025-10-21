import { Router } from 'express';
import {
  getAllPurchaseOrders,
  getPurchaseOrderById,
  createPurchaseOrder,
  updatePurchaseOrderStatus,
  createDelivery,
  updateDelivery
} from '../controllers/purchaseOrder.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/', getAllPurchaseOrders);
router.get('/:id', getPurchaseOrderById);
router.post('/', createPurchaseOrder);
router.patch('/:id/status', updatePurchaseOrderStatus);
router.post('/deliveries', createDelivery);
router.put('/deliveries/:id', updateDelivery);

export default router;
