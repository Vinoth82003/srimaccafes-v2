import { Cloudinary } from '@cloudinary/url-gen';
import { fill } from '@cloudinary/url-gen/actions/resize';
import { v2 as cloudinaryUploader } from 'cloudinary';
import { env } from '../config/env';

cloudinaryUploader.config({
  cloud_name: env.cloudinaryCloudName || process.env.CLOUDINARY_CLOUD_NAME,
  api_key: env.cloudinaryApiKey || process.env.CLOUDINARY_API_KEY,
  api_secret: env.cloudinaryApiSecret || process.env.CLOUDINARY_API_SECRET,
});

// Initialize Cloudinary instance
const cloudinary = new Cloudinary({
  cloud: {
    cloudName: env.cloudinaryCloudName || process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: env.cloudinaryApiKey || process.env.CLOUDINARY_API_KEY,
    apiSecret: env.cloudinaryApiSecret || process.env.CLOUDINARY_API_SECRET,
  },
});

  // Helper functions for Cloudinary operations
  export const cloudinaryHelpers = {
    /**
     * Upload a file (image/pdf/ai/video) to Cloudinary from a Buffer.
     * Server-side upload using the cloudinary v2 SDK.
     */
    async uploadFile(
      buffer: Buffer,
      options?: {
        folder?: string;
        resourceType?: 'image' | 'raw' | 'video' | 'auto';
        publicId?: string;
      }
    ): Promise<{ url: string; publicId: string; format: string }> {
      const result = await new Promise<{
        secure_url: string;
        public_id: string;
        format: string;
      }>((resolve, reject) => {
        const uploadStream = cloudinaryUploader.uploader.upload_stream(
          {
            folder: options?.folder || 'srimaccafes',
            resource_type: options?.resourceType || 'auto',
            public_id: options?.publicId,
          },
          (error, result) => {
            if (error || !result) {
              reject(error || new Error('Cloudinary upload failed'));
              return;
            }
            resolve({
              secure_url: result.secure_url,
              public_id: result.public_id,
              format: result.format,
            });
          }
        );
        uploadStream.end(buffer);
      });

      return {
        url: result.secure_url,
        publicId: result.public_id,
        format: result.format,
      };
    },

    // Upload an image to Cloudinary
    async uploadImage(
      file: File | Buffer,
      options?: {
        folder?: string;
        transformation?: string;
        resourceType?: 'image' | 'raw' | 'video' | 'auto';
      }
    ) {
      if (file instanceof File) {
        const arrayBuffer = await file.arrayBuffer();
        return this.uploadFile(Buffer.from(arrayBuffer), {
          folder: options?.folder,
          resourceType: options?.resourceType ?? 'auto',
        });
      }
      return this.uploadFile(file, {
        folder: options?.folder,
        resourceType: options?.resourceType ?? 'auto',
      });
    },

  // Generate a Cloudinary URL
  getImageUrl(publicId: string, options: {
    width?: number;
    height?: number;
    quality?: number;
    format?: 'webp' | 'avif' | 'jpg' | 'png';
    crop?: 'fill' | 'fit' | 'scale' | 'crop';
  } = {}) {
    const image = cloudinary.image(publicId);
    
    if (options.width || options.height) {
      const resizeAction = fill();
      if (options.width) resizeAction.width(options.width);
      if (options.height) resizeAction.height(options.height);
      image.resize(resizeAction);
    }
    
    if (options.quality) {
      image.quality(options.quality);
    }
    
    if (options.format) {
      image.format(options.format);
    }
    
    return image.toURL();
  },

  // Generate optimized product image URL
  getProductImageUrl(publicId: string, size: 'thumbnail' | 'small' | 'medium' | 'large' = 'medium') {
    const sizes = {
      thumbnail: { width: 150, height: 150, quality: 80 },
      small: { width: 300, height: 300, quality: 85 },
      medium: { width: 600, height: 600, quality: 90 },
      large: { width: 1200, height: 1200, quality: 95 },
    };
    
    return this.getImageUrl(publicId, sizes[size]);
  },

  // Get Cloudinary config for client-side use
  getPublicConfig() {
    return {
      cloudName: env.cloudinaryCloudName || process.env.CLOUDINARY_CLOUD_NAME,
    };
  },
};

export default cloudinary;