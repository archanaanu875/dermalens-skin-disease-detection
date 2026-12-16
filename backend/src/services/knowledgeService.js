import Disease from '../models/Disease.js';
import Recommendation from '../models/Recommendation.js';

/**
 * Lookup a Disease by predicted name (case-insensitive) or auto-create it from AI response.
 */
export async function findOrCreateDisease(aiData) {
  const name = String(aiData?.predictedDisease || '').trim();
  if (!name) return null;

  const normalizedName = name.toLowerCase();
  let disease = await Disease.findOne({ normalizedName });

  if (!disease) {
    disease = await Disease.create({
      name,
      normalizedName,
      description: aiData.description || '',
      symptoms: Array.isArray(aiData.symptoms) ? aiData.symptoms : [],
      causes: Array.isArray(aiData.causes) ? aiData.causes : [],
      affectedAreas: Array.isArray(aiData.affectedAreas) ? aiData.affectedAreas : [],
      severity: aiData.severity || 'varies',
    });
  }

  return disease;
}

/**
 * Lookup a Recommendation by predicted disease name or auto-create it from AI response.
 */
export async function findOrCreateRecommendation(aiData) {
  const diseaseName = String(aiData?.predictedDisease || '').trim();
  if (!diseaseName) return null;

  const normalizedDiseaseName = diseaseName.toLowerCase();
  let recommendation = await Recommendation.findOne({ normalizedDiseaseName });

  if (!recommendation) {
    recommendation = await Recommendation.create({
      diseaseName,
      normalizedDiseaseName,
      precautions: Array.isArray(aiData.precautions) ? aiData.precautions : [],
      homeCare: Array.isArray(aiData.homeCare) ? aiData.homeCare : [],
      nextSteps: Array.isArray(aiData.nextSteps) ? aiData.nextSteps : [],
      consultDoctor: aiData.consultDoctor !== false,
    });
  }

  return recommendation;
}

export async function getDiseaseAndRecommendation(diseaseName) {
  if (!diseaseName) return { disease: null, recommendation: null };
  const normalized = diseaseName.trim().toLowerCase();
  const [disease, recommendation] = await Promise.all([
    Disease.findOne({ normalizedName: normalized }),
    Recommendation.findOne({ normalizedDiseaseName: normalized }),
  ]);
  return { disease, recommendation };
}
