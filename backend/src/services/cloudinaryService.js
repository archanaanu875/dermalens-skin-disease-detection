import cloudinary, { configureCloudinary } from '../config/cloudinary.js';

/**
 * Upload an in-memory image buffer to Cloudinary via upload_stream.
 * Returns { imageUrl, cloudinaryPublicId }.
 */
export async function uploadImageBuffer(buffer, folder = 'skin-scans') {
  const configured = configureCloudinary();
  if (!configured) {
    const err = new Error('Cloudinary storage is not configured on the server.');
    err.statusCode = 500;
    throw err;
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        transformation: [{ quality: 'auto:good', fetch_format: 'auto' }],
      },
      (error, result) => {
        if (error) {
          const uploadErr = new Error(error.message || 'Failed to upload image to Cloudinary.');
          uploadErr.statusCode = 502;
          return reject(uploadErr);
        }
        resolve({
          imageUrl: result.secure_url,
          cloudinaryPublicId: result.public_id,
        });
      }
    );

    stream.end(buffer);
  });
}

export async function deleteCloudinaryImage(publicId) {
  if (!publicId) return null;
  const configured = configureCloudinary();
  if (!configured) return null;

  return cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
}
