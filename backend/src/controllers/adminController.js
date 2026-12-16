import User from '../models/User.js';
import Scan from '../models/Scan.js';
import Disease from '../models/Disease.js';
import Recommendation from '../models/Recommendation.js';
import Feedback from '../models/Feedback.js';
import PasswordResetRequest from '../models/PasswordResetRequest.js';

export async function getAdminStats(req, res, next) {
  try {
    const [
      totalUsers,
      totalScans,
      completedScans,
      failedScans,
      key1Count,
      key2Count,
      openFeedback,
      pendingResets,
      totalDiseases,
    ] = await Promise.all([
      User.countDocuments(),
      Scan.countDocuments(),
      Scan.countDocuments({ status: 'completed' }),
      Scan.countDocuments({ status: 'failed' }),
      Scan.countDocuments({ keyUsed: 'key1' }),
      Scan.countDocuments({ keyUsed: 'key2' }),
      Feedback.countDocuments({ status: 'open' }),
      PasswordResetRequest.countDocuments({ status: 'pending' }),
      Disease.countDocuments(),
    ]);

    return res.json({
      stats: {
        totalUsers,
        totalScans,
        completedScans,
        failedScans,
        key1Count,
        key2Count,
        openFeedback,
        pendingResets,
        totalDiseases,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function listUsers(req, res, next) {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    return res.json({ users: users.map((u) => u.toSafeObject()) });
  } catch (error) {
    next(error);
  }
}

export async function toggleUserActive(req, res, next) {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot deactivate your own admin account.' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    user.active = !user.active;
    await user.save();

    return res.json({
      message: `User ${user.active ? 'activated' : 'deactivated'} successfully.`,
      user: user.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteUser(req, res, next) {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot delete your own admin account.' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    await user.deleteOne();
    return res.json({ message: 'User deleted successfully.' });
  } catch (error) {
    next(error);
  }
}

export async function listDiseases(req, res, next) {
  try {
    const diseases = await Disease.find().sort({ name: 1 });
    return res.json({ diseases });
  } catch (error) {
    next(error);
  }
}

export async function createDisease(req, res, next) {
  try {
    const { name, description, symptoms, causes, affectedAreas, severity } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Disease name is required.' });
    }

    const normalizedName = name.trim().toLowerCase();
    const existing = await Disease.findOne({ normalizedName });
    if (existing) {
      return res.status(409).json({ message: 'A disease with this name already exists.' });
    }

    const disease = await Disease.create({
      name: name.trim(),
      normalizedName,
      description: description || '',
      symptoms: Array.isArray(symptoms) ? symptoms : [],
      causes: Array.isArray(causes) ? causes : [],
      affectedAreas: Array.isArray(affectedAreas) ? affectedAreas : [],
      severity: severity || 'varies',
    });

    return res.status(201).json({ message: 'Disease added.', disease });
  } catch (error) {
    next(error);
  }
}

export async function updateDisease(req, res, next) {
  try {
    const disease = await Disease.findById(req.params.id);
    if (!disease) {
      return res.status(404).json({ message: 'Disease not found.' });
    }

    const { name, description, symptoms, causes, affectedAreas, severity } = req.body;
    if (name !== undefined && name.trim()) {
      disease.name = name.trim();
      disease.normalizedName = name.trim().toLowerCase();
    }
    if (description !== undefined) disease.description = description;
    if (Array.isArray(symptoms)) disease.symptoms = symptoms;
    if (Array.isArray(causes)) disease.causes = causes;
    if (Array.isArray(affectedAreas)) disease.affectedAreas = affectedAreas;
    if (severity !== undefined) disease.severity = severity;

    await disease.save();
    return res.json({ message: 'Disease updated.', disease });
  } catch (error) {
    next(error);
  }
}

export async function deleteDisease(req, res, next) {
  try {
    const disease = await Disease.findByIdAndDelete(req.params.id);
    if (!disease) {
      return res.status(404).json({ message: 'Disease not found.' });
    }
    return res.json({ message: 'Disease deleted.' });
  } catch (error) {
    next(error);
  }
}

export async function listRecommendations(req, res, next) {
  try {
    const recommendations = await Recommendation.find().sort({ diseaseName: 1 });
    return res.json({ recommendations });
  } catch (error) {
    next(error);
  }
}

export async function createRecommendation(req, res, next) {
  try {
    const { diseaseName, precautions, homeCare, nextSteps, consultDoctor } = req.body;
    if (!diseaseName || !diseaseName.trim()) {
      return res.status(400).json({ message: 'Disease name is required.' });
    }

    const normalizedDiseaseName = diseaseName.trim().toLowerCase();
    const existing = await Recommendation.findOne({ normalizedDiseaseName });
    if (existing) {
      return res.status(409).json({ message: 'Recommendations for this disease already exist.' });
    }

    const recommendation = await Recommendation.create({
      diseaseName: diseaseName.trim(),
      normalizedDiseaseName,
      precautions: Array.isArray(precautions) ? precautions : [],
      homeCare: Array.isArray(homeCare) ? homeCare : [],
      nextSteps: Array.isArray(nextSteps) ? nextSteps : [],
      consultDoctor: consultDoctor !== false,
    });

    return res.status(201).json({ message: 'Recommendation added.', recommendation });
  } catch (error) {
    next(error);
  }
}

export async function updateRecommendation(req, res, next) {
  try {
    const recommendation = await Recommendation.findById(req.params.id);
    if (!recommendation) {
      return res.status(404).json({ message: 'Recommendation not found.' });
    }

    const { diseaseName, precautions, homeCare, nextSteps, consultDoctor } = req.body;
    if (diseaseName !== undefined && diseaseName.trim()) {
      recommendation.diseaseName = diseaseName.trim();
      recommendation.normalizedDiseaseName = diseaseName.trim().toLowerCase();
    }
    if (Array.isArray(precautions)) recommendation.precautions = precautions;
    if (Array.isArray(homeCare)) recommendation.homeCare = homeCare;
    if (Array.isArray(nextSteps)) recommendation.nextSteps = nextSteps;
    if (typeof consultDoctor === 'boolean') recommendation.consultDoctor = consultDoctor;

    await recommendation.save();
    return res.json({ message: 'Recommendation updated.', recommendation });
  } catch (error) {
    next(error);
  }
}

export async function deleteRecommendation(req, res, next) {
  try {
    const recommendation = await Recommendation.findByIdAndDelete(req.params.id);
    if (!recommendation) {
      return res.status(404).json({ message: 'Recommendation not found.' });
    }
    return res.json({ message: 'Recommendation deleted.' });
  } catch (error) {
    next(error);
  }
}

export async function listFeedback(req, res, next) {
  try {
    const feedback = await Feedback.find()
      .populate('userId', 'name email whatsapp location')
      .sort({ createdAt: -1 });
    return res.json({ feedback });
  } catch (error) {
    next(error);
  }
}

export async function updateFeedbackStatus(req, res, next) {
  try {
    const { status } = req.body;
    if (!['open', 'closed'].includes(status)) {
      return res.status(400).json({ message: 'Status must be open or closed.' });
    }

    const item = await Feedback.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('userId', 'name email');

    if (!item) {
      return res.status(404).json({ message: 'Feedback record not found.' });
    }

    return res.json({ message: `Feedback marked as ${status}.`, feedback: item });
  } catch (error) {
    next(error);
  }
}

export async function listPasswordResets(req, res, next) {
  try {
    const requests = await PasswordResetRequest.find().sort({ status: 1, createdAt: -1 });
    return res.json({ requests });
  } catch (error) {
    next(error);
  }
}

export async function resolvePasswordReset(req, res, next) {
  try {
    const resetReq = await PasswordResetRequest.findById(req.params.id);
    if (!resetReq) {
      return res.status(404).json({ message: 'Password reset request not found.' });
    }

    const { temporaryPassword } = req.body || {};
    if (temporaryPassword && String(temporaryPassword).trim().length >= 6) {
      const user = await User.findOne({ email: resetReq.email });
      if (user) {
        user.password = String(temporaryPassword).trim();
        await user.save();
      }
    }

    resetReq.status = 'resolved';
    resetReq.resolvedBy = req.user._id;
    resetReq.resolvedAt = new Date();
    await resetReq.save();

    return res.json({
      message: 'Password reset request marked as resolved.',
      request: resetReq,
    });
  } catch (error) {
    next(error);
  }
}
