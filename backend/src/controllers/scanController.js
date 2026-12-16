import Scan from '../models/Scan.js';
import User from '../models/User.js';
import { MEDICAL_DISCLAIMER } from '../constants/disclaimer.js';
import { uploadImageBuffer, deleteCloudinaryImage } from '../services/cloudinaryService.js';
import { analyzeSkinImage } from '../services/geminiService.js';
import {
  findOrCreateDisease,
  findOrCreateRecommendation,
  getDiseaseAndRecommendation,
} from '../services/knowledgeService.js';

export function createScanController(deps = {}) {
  const uploadToCloud = deps.uploadImageBuffer || uploadImageBuffer;
  const deleteFromCloud = deps.deleteCloudinaryImage || deleteCloudinaryImage;
  const runGemini = deps.analyzeSkinImage || analyzeSkinImage;
  const ensureDisease = deps.findOrCreateDisease || findOrCreateDisease;
  const ensureRecommendation = deps.findOrCreateRecommendation || findOrCreateRecommendation;
  const lookupKnowledge = deps.getDiseaseAndRecommendation || getDiseaseAndRecommendation;

  return {
    async createScan(req, res, next) {
      let uploaded = null;
      let scan = null;

      try {
        if (!req.file || !req.file.buffer) {
          return res.status(400).json({ message: 'Please attach a JPG or PNG skin image.' });
        }

        uploaded = await uploadToCloud(req.file.buffer);

        scan = await Scan.create({
          userId: req.user._id,
          imageUrl: uploaded.imageUrl,
          cloudinaryPublicId: uploaded.cloudinaryPublicId,
          status: 'pending',
        });

        const patientNotes = String(req.body?.symptomsContext || '').trim().slice(0, 400);

        const { data: aiData, keyUsed } = await runGemini({
          imageBuffer: req.file.buffer,
          mimeType: req.file.mimetype,
          patientNotes,
        });

        const [disease, recommendation] = await Promise.all([
          aiData.isSkinImage ? ensureDisease(aiData) : Promise.resolve(null),
          aiData.isSkinImage ? ensureRecommendation(aiData) : Promise.resolve(null),
        ]);

        scan.predictedDisease = aiData.predictedDisease;
        scan.confidence = aiData.confidence;
        scan.aiResponse = aiData;
        scan.keyUsed = keyUsed;
        scan.status = 'completed';
        await scan.save();

        return res.status(201).json({
          message: 'Skin scan completed.',
          scan,
          disease,
          recommendation,
          userLocation: req.user?.location || '',
          disclaimer: MEDICAL_DISCLAIMER,
        });
      } catch (error) {
        if (scan) {
          scan.status = 'failed';
          scan.errorMessage = error.message;
          await scan.save().catch(() => {});
        }
        next(error);
      }
    },

    async getMyScans(req, res, next) {
      try {
        const scans = await Scan.find({ userId: req.user._id }).sort({ createdAt: -1 });
        return res.json({ scans });
      } catch (error) {
        next(error);
      }
    },

    async getScanById(req, res, next) {
      try {
        const scan = await Scan.findById(req.params.id);
        if (!scan) {
          return res.status(404).json({ message: 'Scan not found.' });
        }

        const isOwner = scan.userId.toString() === req.user._id.toString();
        if (!isOwner && req.user.role !== 'admin') {
          return res.status(403).json({ message: 'You do not have access to this scan.' });
        }

        const [{ disease, recommendation }, owner] = await Promise.all([
          lookupKnowledge(scan.predictedDisease),
          scan.userId?.toString() === req.user._id?.toString()
            ? Promise.resolve(req.user)
            : User.findById(scan.userId).select('location').catch(() => null),
        ]);

        return res.json({
          scan,
          disease,
          recommendation,
          userLocation: owner?.location || req.user?.location || '',
          disclaimer: MEDICAL_DISCLAIMER,
        });
      } catch (error) {
        next(error);
      }
    },

    async deleteScan(req, res, next) {
      try {
        const scan = await Scan.findById(req.params.id);
        if (!scan) {
          return res.status(404).json({ message: 'Scan not found.' });
        }

        const isOwner = scan.userId.toString() === req.user._id.toString();
        if (!isOwner && req.user.role !== 'admin') {
          return res.status(403).json({ message: 'You do not have permission to delete this scan.' });
        }

        await deleteFromCloud(scan.cloudinaryPublicId).catch(() => {});
        await scan.deleteOne();

        return res.json({ message: 'Scan deleted successfully.' });
      } catch (error) {
        next(error);
      }
    },
  };
}
