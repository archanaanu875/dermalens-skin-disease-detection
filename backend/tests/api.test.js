import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp } from '../src/app.js';
import { signToken } from '../src/utils/jwt.js';
import { adminOnly } from '../src/middleware/authMiddleware.js';
import { uploadSingleImage, MAX_IMAGE_BYTES } from '../src/middleware/uploadMiddleware.js';
import { createScanController } from '../src/controllers/scanController.js';
import User from '../src/models/User.js';
import Scan from '../src/models/Scan.js';
import { MEDICAL_DISCLAIMER } from '../src/constants/disclaimer.js';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-key-for-gravitas-verification-1234';

function startTestServer(app) {
  return new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({
        server,
        baseUrl: `http://127.0.0.1:${port}`,
      });
    });
  });
}

test('GET /api/health returns 200 ok', async () => {
  const app = createApp();
  const { server, baseUrl } = await startTestServer(app);
  try {
    const res = await fetch(`${baseUrl}/api/health`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.status, 'ok');
    assert.equal(body.service, 'skin-disease-backend');
  } finally {
    server.close();
  }
});

test('Protected endpoints reject unauthenticated requests with 401', async () => {
  const app = createApp();
  const { server, baseUrl } = await startTestServer(app);
  try {
    for (const path of ['/api/scans', '/api/auth/profile', '/api/feedback/my', '/api/admin/stats']) {
      const res = await fetch(`${baseUrl}${path}`);
      assert.equal(res.status, 401, `Expected 401 for ${path}`);
    }
  } finally {
    server.close();
  }
});

test('adminOnly blocks standard user role with 403 and permits admin', () => {
  let statusCode = null;
  let nextCalled = false;

  adminOnly(
    { user: { role: 'user' } },
    {
      status(code) {
        statusCode = code;
        return { json() {} };
      },
    },
    () => {
      nextCalled = true;
    }
  );
  assert.equal(statusCode, 403);
  assert.equal(nextCalled, false);

  let adminNextCalled = false;
  adminOnly(
    { user: { role: 'admin' } },
    { status() { return { json() {} }; } },
    () => {
      adminNextCalled = true;
    }
  );
  assert.equal(adminNextCalled, true);
});

test('uploadSingleImage rejects unsupported MIME type and oversized files', async () => {
  const app = createApp();
  // Test via direct multipart POST to /api/scans with valid JWT and mocked User.findById
  const origFindById = User.findById;
  User.findById = async (id) => ({
    _id: id,
    role: 'user',
    active: true,
  });

  const token = signToken({ id: '507f1f77bcf86cd799439011', role: 'user' });
  const { server, baseUrl } = await startTestServer(app);

  try {
    const formPdf = new FormData();
    formPdf.append('image', new Blob(['%PDF-1.4'], { type: 'application/pdf' }), 'doc.pdf');

    const resPdf = await fetch(`${baseUrl}/api/scans`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formPdf,
    });
    assert.equal(resPdf.status, 400);
    const pdfBody = await resPdf.json();
    assert.match(pdfBody.message, /JPG and PNG/i);

    const bigBuffer = new Uint8Array(MAX_IMAGE_BYTES + 1024);
    const formBig = new FormData();
    formBig.append('image', new Blob([bigBuffer], { type: 'image/jpeg' }), 'huge.jpg');

    const resBig = await fetch(`${baseUrl}/api/scans`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formBig,
    });
    assert.equal(resBig.status, 400);
    const bigBody = await resBig.json();
    assert.match(bigBody.message, /5 MB/i);
  } finally {
    User.findById = origFindById;
    server.close();
  }
});

test('createScan controller orchestrates Cloudinary upload, Gemini AI, and knowledge auto-create', async () => {
  const savedScans = [];
  const origCreate = Scan.create;
  Scan.create = async (doc) => {
    const record = {
      ...doc,
      _id: '507f1f77bcf86cd799439099',
      async save() {
        savedScans.push({ ...this });
        return this;
      },
    };
    return record;
  };

  try {
    const controller = createScanController({
      uploadImageBuffer: async () => ({
        imageUrl: 'https://res.cloudinary.com/demo/image/upload/v1/skin-scans/sample.jpg',
        cloudinaryPublicId: 'skin-scans/sample',
      }),
      analyzeSkinImage: async () => ({
        keyUsed: 'key2',
        data: {
          isSkinImage: true,
          predictedDisease: 'Seborrheic Dermatitis',
          confidence: 84,
          description: 'Common inflammatory flaking condition.',
          symptoms: ['Flaking', 'Redness'],
          causes: ['Yeast overgrowth'],
          affectedAreas: ['Scalp'],
          severity: 'mild',
          precautions: ['Avoid scratching'],
          homeCare: ['Gentle wash'],
          nextSteps: ['See dermatologist if persistent'],
          consultDoctor: true,
          doctorSpecialty: 'Dermatologist',
          disclaimerNote: 'Preliminary only.',
        },
      }),
      findOrCreateDisease: async (ai) => ({ name: ai.predictedDisease, severity: ai.severity }),
      findOrCreateRecommendation: async (ai) => ({ diseaseName: ai.predictedDisease, consultDoctor: true }),
    });

    let responseStatus = 200;
    let responseJson = null;

    await controller.createScan(
      {
        user: { _id: '507f1f77bcf86cd799439011', location: 'Bengaluru, India' },
        file: { buffer: Buffer.from('jpg-data'), mimetype: 'image/jpeg' },
      },
      {
        status(code) {
          responseStatus = code;
          return this;
        },
        json(payload) {
          responseJson = payload;
          return this;
        },
      },
      (err) => {
        throw err;
      }
    );

    assert.equal(responseStatus, 201);
    assert.equal(responseJson.scan.keyUsed, 'key2');
    assert.equal(responseJson.scan.status, 'completed');
    assert.equal(responseJson.disease.name, 'Seborrheic Dermatitis');
    assert.equal(responseJson.recommendation.consultDoctor, true);
    assert.equal(responseJson.userLocation, 'Bengaluru, India');
    assert.equal(responseJson.disclaimer, MEDICAL_DISCLAIMER);
    assert.equal(savedScans.length, 1);
  } finally {
    Scan.create = origCreate;
  }
});
