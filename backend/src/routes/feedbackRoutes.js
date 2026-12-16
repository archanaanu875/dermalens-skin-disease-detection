import { Router } from 'express';
import { body } from 'express-validator';
import { submitFeedback, getMyFeedback } from '../controllers/feedbackController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

router.post(
  '/',
  [
    body('message').trim().notEmpty().withMessage('Feedback message is required.'),
    body('rating')
      .optional()
      .isInt({ min: 1, max: 5 })
      .withMessage('Rating must be between 1 and 5.'),
    body('type')
      .optional()
      .isIn(['feedback', 'bug', 'report'])
      .withMessage('Type must be feedback, bug, or report.'),
  ],
  submitFeedback
);

router.get('/my', getMyFeedback);

export default router;
