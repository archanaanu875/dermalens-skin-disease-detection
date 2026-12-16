import { GoogleGenAI, Type } from '@google/genai';

const DEFAULT_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
const DEFAULT_TIMEOUT_MS = 25000;

export const SKIN_ANALYSIS_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    isSkinImage: {
      type: Type.BOOLEAN,
      description: 'True if the uploaded image clearly shows human skin, scalp, nail, or a visible skin lesion.',
    },
    predictedDisease: {
      type: Type.STRING,
      description: 'Most likely preliminary skin condition name (or "Non-skin / Unclear Image" if isSkinImage is false).',
    },
    confidence: {
      type: Type.NUMBER,
      description: 'Estimated confidence percentage from 0 to 100.',
    },
    description: {
      type: Type.STRING,
      description: 'Clear, accessible overview of the predicted skin condition.',
    },
    symptoms: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Common visible or physical symptoms associated with the condition.',
    },
    causes: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Typical underlying causes or triggers.',
    },
    affectedAreas: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Body areas commonly affected by this condition.',
    },
    severity: {
      type: Type.STRING,
      description: 'One of: mild, moderate, severe, varies.',
    },
    precautions: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Safety precautions to avoid worsening or spreading.',
    },
    homeCare: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Safe, gentle supportive self-care steps.',
    },
    nextSteps: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Actionable next steps including clinical evaluation.',
    },
    consultDoctor: {
      type: Type.BOOLEAN,
      description: 'Whether consulting a qualified dermatologist or doctor is recommended.',
    },
    doctorSpecialty: {
      type: Type.STRING,
      description: 'Recommended medical specialist type for Google Maps search, e.g., Dermatologist, Allergist, or Skin Specialist.',
    },
    disclaimerNote: {
      type: Type.STRING,
      description: 'Brief clinical reminder that this is preliminary AI guidance, not a medical diagnosis.',
    },
  },
  required: [
    'isSkinImage',
    'predictedDisease',
    'confidence',
    'description',
    'symptoms',
    'causes',
    'affectedAreas',
    'severity',
    'precautions',
    'homeCare',
    'nextSteps',
    'consultDoctor',
    'disclaimerNote',
  ],
};

const ANALYSIS_PROMPT = `You are a cautious dermatology triage assistant providing preliminary educational information from a skin photograph.
Analyze the attached image and return strictly valid JSON matching the required schema.
Rules:
1. If the image is NOT a skin/scalp/nail photograph or is too blurry/dark to evaluate, set isSkinImage to false, predictedDisease to "Unclear or Non-Skin Image", confidence to 0, severity to "varies", and consultDoctor to true.
2. Never prescribe prescription-only medications or claim a definitive diagnosis.
3. Normalize severity strictly to one of: "mild", "moderate", "severe", or "varies".
4. Keep arrays concise (3-5 clear, patient-friendly bullet items each).`;

function normalizeSeverity(value) {
  const allowed = ['mild', 'moderate', 'severe', 'varies'];
  const lower = String(value || '').trim().toLowerCase();
  return allowed.includes(lower) ? lower : 'varies';
}

function defaultClientFactory(apiKey) {
  return new GoogleGenAI({ apiKey });
}

async function runWithTimeout(promise, timeoutMs) {
  let timer;
  try {
    return await Promise.race([
      promise,
      new Promise((_, reject) => {
        timer = setTimeout(() => {
          const err = new Error(`Gemini request timed out after ${timeoutMs}ms`);
          err.code = 'ETIMEDOUT';
          reject(err);
        }, timeoutMs);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

async function callSingleGeminiKey({
  apiKey,
  imageBuffer,
  mimeType,
  patientNotes = '',
  model,
  timeoutMs,
  createClient,
}) {
  const ai = createClient(apiKey);
  const base64Image = imageBuffer.toString('base64');
  const promptText = patientNotes
    ? `${ANALYSIS_PROMPT}\n\nOptional patient-reported context: ${patientNotes}`
    : ANALYSIS_PROMPT;

  const response = await runWithTimeout(
    ai.models.generateContent({
      model,
      contents: [
        {
          inlineData: {
            mimeType,
            data: base64Image,
          },
        },
        { text: promptText },
      ],
      config: {
        responseMimeType: 'application/json',
        responseSchema: SKIN_ANALYSIS_SCHEMA,
      },
    }),
    timeoutMs
  );

  if (!response?.text) {
    throw new Error('Gemini returned an empty response.');
  }

  const parsed = JSON.parse(response.text);
  return {
    ...parsed,
    confidence: Math.min(100, Math.max(0, Number(parsed.confidence) || 0)),
    severity: normalizeSeverity(parsed.severity),
    consultDoctor: parsed.consultDoctor !== false,
    doctorSpecialty: String(parsed.doctorSpecialty || 'Dermatologist').trim(),
  };
}

/**
 * Analyze a skin image using Gemini Key 1 with automatic fallback to Gemini Key 2.
 * Returns { data, keyUsed } or throws a 503 error if both keys fail.
 */
export async function analyzeSkinImage({
  imageBuffer,
  mimeType,
  patientNotes = '',
  key1 = process.env.GEMINI_API_KEY_1,
  key2 = process.env.GEMINI_API_KEY_2,
  model = DEFAULT_MODEL,
  timeoutMs = DEFAULT_TIMEOUT_MS,
  createClient = defaultClientFactory,
}) {
  if (!imageBuffer || !mimeType) {
    const err = new Error('Image buffer and MIME type are required for AI analysis.');
    err.statusCode = 400;
    throw err;
  }

  const attempts = [
    { keyName: 'key1', apiKey: key1 },
    { keyName: 'key2', apiKey: key2 },
  ].filter((item) => Boolean(item.apiKey && item.apiKey.trim()));

  if (attempts.length === 0) {
    const err = new Error('AI service is not configured. Please add Gemini API keys.');
    err.statusCode = 503;
    throw err;
  }

  const failures = [];
  for (const attempt of attempts) {
    try {
      const data = await callSingleGeminiKey({
        apiKey: attempt.apiKey,
        imageBuffer,
        mimeType,
        patientNotes,
        model,
        timeoutMs,
        createClient,
      });
      return { data, keyUsed: attempt.keyName };
    } catch (error) {
      failures.push(`${attempt.keyName}: ${error.message}`);
      console.warn(`[GeminiService] ${attempt.keyName} failed -> ${error.message}`);
    }
  }

  const busyError = new Error('AI service is currently busy. Please try again in a moment.');
  busyError.statusCode = 503;
  busyError.details = failures;
  throw busyError;
}
