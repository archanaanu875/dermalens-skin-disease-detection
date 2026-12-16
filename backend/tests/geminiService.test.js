import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeSkinImage } from '../src/services/geminiService.js';

const sampleBuffer = Buffer.from('fake-jpeg-bytes');

const validPayload = {
  isSkinImage: true,
  predictedDisease: 'Contact Dermatitis',
  confidence: 88,
  description: 'Localized skin reaction to an irritant or allergen.',
  symptoms: ['Redness', 'Itching'],
  causes: ['Fragrance', 'Nickel'],
  affectedAreas: ['Hands'],
  severity: 'mild',
  precautions: ['Avoid trigger'],
  homeCare: ['Cool compress'],
  nextSteps: ['Consult a doctor if persistent'],
  consultDoctor: true,
  disclaimerNote: 'Preliminary AI guidance only.',
};

test('analyzeSkinImage uses key1 when primary key succeeds', async () => {
  const result = await analyzeSkinImage({
    imageBuffer: sampleBuffer,
    mimeType: 'image/jpeg',
    key1: 'valid-key-1',
    key2: 'valid-key-2',
    createClient: (apiKey) => ({
      models: {
        async generateContent() {
          assert.equal(apiKey, 'valid-key-1');
          return { text: JSON.stringify(validPayload) };
        },
      },
    }),
  });

  assert.equal(result.keyUsed, 'key1');
  assert.equal(result.data.predictedDisease, 'Contact Dermatitis');
  assert.equal(result.data.confidence, 88);
  assert.equal(result.data.severity, 'mild');
});

test('analyzeSkinImage falls back to key2 when key1 fails', async () => {
  const calledKeys = [];

  const result = await analyzeSkinImage({
    imageBuffer: sampleBuffer,
    mimeType: 'image/png',
    key1: 'quota-exhausted-key-1',
    key2: 'working-key-2',
    createClient: (apiKey) => ({
      models: {
        async generateContent() {
          calledKeys.push(apiKey);
          if (apiKey === 'quota-exhausted-key-1') {
            throw new Error('429 RESOURCE_EXHAUSTED');
          }
          return { text: JSON.stringify(validPayload) };
        },
      },
    }),
  });

  assert.deepEqual(calledKeys, ['quota-exhausted-key-1', 'working-key-2']);
  assert.equal(result.keyUsed, 'key2');
  assert.equal(result.data.predictedDisease, 'Contact Dermatitis');
});

test('analyzeSkinImage throws 503 friendly error when both keys fail', async () => {
  await assert.rejects(
    () =>
      analyzeSkinImage({
        imageBuffer: sampleBuffer,
        mimeType: 'image/jpeg',
        key1: 'bad-key-1',
        key2: 'bad-key-2',
        createClient: () => ({
          models: {
            async generateContent() {
              throw new Error('Service unavailable');
            },
          },
        }),
      }),
    (err) => {
      assert.equal(err.statusCode, 503);
      assert.match(err.message, /AI service is currently busy/i);
      return true;
    }
  );
});

test('analyzeSkinImage throws 400 when image buffer is missing', async () => {
  await assert.rejects(
    () =>
      analyzeSkinImage({
        imageBuffer: null,
        mimeType: 'image/jpeg',
        key1: 'k1',
      }),
    (err) => err.statusCode === 400
  );
});
