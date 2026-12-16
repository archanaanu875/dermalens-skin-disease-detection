import { Router } from 'express';
import { protect, adminOnly } from '../middleware/authMiddleware.js';
import {
  getAdminStats,
  listUsers,
  toggleUserActive,
  deleteUser,
  listDiseases,
  createDisease,
  updateDisease,
  deleteDisease,
  listRecommendations,
  createRecommendation,
  updateRecommendation,
  deleteRecommendation,
  listFeedback,
  updateFeedbackStatus,
  listPasswordResets,
  resolvePasswordReset,
} from '../controllers/adminController.js';

const router = Router();

router.use(protect, adminOnly);

router.get('/stats', getAdminStats);

router.get('/users', listUsers);
router.patch('/users/:id/toggle-active', toggleUserActive);
router.delete('/users/:id', deleteUser);

router.get('/diseases', listDiseases);
router.post('/diseases', createDisease);
router.put('/diseases/:id', updateDisease);
router.delete('/diseases/:id', deleteDisease);

router.get('/recommendations', listRecommendations);
router.post('/recommendations', createRecommendation);
router.put('/recommendations/:id', updateRecommendation);
router.delete('/recommendations/:id', deleteRecommendation);

router.get('/feedback', listFeedback);
router.patch('/feedback/:id', updateFeedbackStatus);

router.get('/password-resets', listPasswordResets);
router.patch('/password-resets/:id/resolve', resolvePasswordReset);

export default router;
