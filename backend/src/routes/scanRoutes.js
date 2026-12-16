import { Router } from 'express';
import { createScanController } from '../controllers/scanController.js';
import { protect } from '../middleware/authMiddleware.js';
import { uploadSingleImage } from '../middleware/uploadMiddleware.js';

export function createScanRouter(deps = {}) {
  const router = Router();
  const controller = createScanController(deps);

  router.use(protect);

  router.post('/', uploadSingleImage, controller.createScan);
  router.get('/', controller.getMyScans);
  router.get('/:id', controller.getScanById);
  router.delete('/:id', controller.deleteScan);

  return router;
}

export default createScanRouter();
