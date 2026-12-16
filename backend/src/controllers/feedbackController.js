import { validationResult } from 'express-validator';
import Feedback from '../models/Feedback.js';

export async function submitFeedback(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg, errors: errors.array() });
    }

    const { message, rating, type } = req.body;
    const item = await Feedback.create({
      userId: req.user._id,
      message: message.trim(),
      rating: rating ? Number(rating) : 5,
      type: type || 'feedback',
      status: 'open',
    });

    return res.status(201).json({
      message: 'Thank you for your feedback.',
      feedback: item,
    });
  } catch (error) {
    next(error);
  }
}

export async function getMyFeedback(req, res, next) {
  try {
    const feedback = await Feedback.find({ userId: req.user._id }).sort({ createdAt: -1 });
    return res.json({ feedback });
  } catch (error) {
    next(error);
  }
}
