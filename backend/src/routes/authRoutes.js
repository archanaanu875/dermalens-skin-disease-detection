import { Router } from 'express';
import { body } from 'express-validator';
import { createAuthController } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

export function createAuthRouter(deps = {}) {
  const router = Router();
  const controller = createAuthController(deps);

  router.post(
    '/register',
    [
      body('name').trim().notEmpty().withMessage('Name is required.'),
      body('whatsapp').trim().notEmpty().withMessage('WhatsApp number is required.'),
      body('email').isEmail().withMessage('Valid email is required.'),
      body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters.'),
      body('location').trim().notEmpty().withMessage('Location is required.'),
    ],
    controller.register
  );

  router.post(
    '/login',
    [
      body('email').isEmail().withMessage('Valid email is required.'),
      body('password').notEmpty().withMessage('Password is required.'),
    ],
    controller.login
  );

  router.post(
    '/forgot-password',
    [
      body('name').trim().notEmpty().withMessage('Name is required.'),
      body('email').isEmail().withMessage('Valid email is required.'),
    ],
    controller.forgotPassword
  );

  router.get('/profile', protect, controller.getProfile);

  router.put(
    '/profile',
    protect,
    [
      body('name').optional().trim().notEmpty().withMessage('Name cannot be empty.'),
      body('whatsapp').optional().trim().notEmpty().withMessage('WhatsApp cannot be empty.'),
      body('location').optional().trim().notEmpty().withMessage('Location cannot be empty.'),
    ],
    controller.updateProfile
  );

  router.put(
    '/change-password',
    protect,
    [
      body('currentPassword').notEmpty().withMessage('Current password is required.'),
      body('newPassword')
        .isLength({ min: 6 })
        .withMessage('New password must be at least 6 characters.'),
    ],
    controller.changePassword
  );

  return router;
}

export default createAuthRouter();
