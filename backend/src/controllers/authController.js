import { validationResult } from 'express-validator';
import User from '../models/User.js';
import PasswordResetRequest from '../models/PasswordResetRequest.js';
import { signToken } from '../utils/jwt.js';
import { sendPasswordResetNotification } from '../utils/mailer.js';

function handleValidation(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({
      message: errors.array()[0].msg,
      errors: errors.array(),
    });
    return true;
  }
  return false;
}

export function createAuthController(deps = {}) {
  const sendResetEmail = deps.sendPasswordResetNotification || sendPasswordResetNotification;

  return {
    async register(req, res, next) {
      try {
        if (handleValidation(req, res)) return;

        const { name, whatsapp, email, password, location } = req.body;
        const normalizedEmail = email.trim().toLowerCase();

        const existing = await User.findOne({ email: normalizedEmail });
        if (existing) {
          return res.status(409).json({ message: 'An account with this email already exists.' });
        }

        const user = await User.create({
          name: name.trim(),
          whatsapp: whatsapp.trim(),
          email: normalizedEmail,
          password,
          location: location.trim(),
          role: 'user',
          active: true,
        });

        const token = signToken(user);
        return res.status(201).json({
          message: 'Account created successfully.',
          token,
          user: user.toSafeObject(),
        });
      } catch (error) {
        next(error);
      }
    },

    async login(req, res, next) {
      try {
        if (handleValidation(req, res)) return;

        const { email, password } = req.body;
        const normalizedEmail = email.trim().toLowerCase();

        const user = await User.findOne({ email: normalizedEmail }).select('+password');
        if (!user) {
          return res.status(401).json({ message: 'Invalid email or password.' });
        }

        if (!user.active) {
          return res.status(403).json({ message: 'Account is deactivated. Please contact admin.' });
        }

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
          return res.status(401).json({ message: 'Invalid email or password.' });
        }

        const token = signToken(user);
        return res.json({
          message: 'Signed in successfully.',
          token,
          user: user.toSafeObject(),
        });
      } catch (error) {
        next(error);
      }
    },

    async forgotPassword(req, res, next) {
      try {
        if (handleValidation(req, res)) return;

        const { name, email } = req.body;
        const resetRequest = await PasswordResetRequest.create({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          status: 'pending',
        });

        let emailResult = { sent: false };
        try {
          emailResult = await sendResetEmail({
            name: resetRequest.name,
            email: resetRequest.email,
            requestId: resetRequest._id.toString(),
          });
        } catch (mailError) {
          console.warn('[AuthController] Email notification failed:', mailError.message);
        }

        const supportEmail = process.env.ADMIN_RESET_EMAIL || 'archanaanu875@gmail.com';
        return res.status(201).json({
          message: `Password reset request submitted. Support has been notified at ${supportEmail}.`,
          requestId: resetRequest._id,
          emailSent: emailResult.sent,
        });
      } catch (error) {
        next(error);
      }
    },

    async getProfile(req, res) {
      return res.json({ user: req.user.toSafeObject() });
    },

    async updateProfile(req, res, next) {
      try {
        if (handleValidation(req, res)) return;

        const { name, whatsapp, location } = req.body;
        const user = await User.findById(req.user._id);
        if (!user) {
          return res.status(404).json({ message: 'User not found.' });
        }

        if (name !== undefined) user.name = name.trim();
        if (whatsapp !== undefined) user.whatsapp = whatsapp.trim();
        if (location !== undefined) user.location = location.trim();

        await user.save();
        return res.json({
          message: 'Profile updated successfully.',
          user: user.toSafeObject(),
        });
      } catch (error) {
        next(error);
      }
    },

    async changePassword(req, res, next) {
      try {
        if (handleValidation(req, res)) return;

        const { currentPassword, newPassword } = req.body;
        const user = await User.findById(req.user._id).select('+password');
        if (!user) {
          return res.status(404).json({ message: 'User not found.' });
        }

        const isMatch = await user.comparePassword(currentPassword);
        if (!isMatch) {
          return res.status(400).json({ message: 'Current password is incorrect.' });
        }

        user.password = newPassword;
        await user.save();

        return res.json({ message: 'Password updated successfully.' });
      } catch (error) {
        next(error);
      }
    },
  };
}
