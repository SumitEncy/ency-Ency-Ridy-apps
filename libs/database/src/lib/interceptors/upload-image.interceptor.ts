// common/interceptors/upload-image.interceptor.ts
import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  UseInterceptors,
  applyDecorators,
  mixin,
  Type,
  Logger,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import sharp from 'sharp';
import * as path from 'path';
import * as fs from 'fs/promises';
import { Request } from 'express';

function createUploadImageInterceptor(
  fieldName = 'file',
): Type<NestInterceptor> {
  @Injectable()
  class SharpImageInterceptor implements NestInterceptor {
    private readonly logger = new Logger('SharpImageInterceptor');

    private fileInterceptor = new (FileInterceptor(fieldName, {
      storage: memoryStorage(),
      limits: { fileSize: 10 * 1024 * 1024 },
      fileFilter: (req, file, cb) => {
        const allowed =
          /\.(jpg|jpeg|png|gif|heic|heif|webp|bmp|tiff|tif|svg|ico|avif|jfif|pjpeg|pjp)$/i;
        if (!file.originalname.match(allowed)) {
          this.logger.warn(
            `File rejected: ${file.originalname} - Only image files are allowed`,
          );
          return cb(new Error('Only image files are allowed!'), false);
        }
        this.logger.debug(`File accepted: ${file.originalname}`);
        cb(null, true);
      },
    }))();

    async intercept(context: ExecutionContext, next: CallHandler) {
      const ctx = context.switchToHttp();
      const req = ctx.getRequest<Request>();

      this.logger.log(`Processing image upload for field: ${fieldName}`);

      try {
        // Apply base multer interceptor first
        await this.fileInterceptor.intercept(context, next);

        if (req.file && req.file.buffer) {
          this.logger.log(
            `File received: ${req.file.originalname}, size: ${req.file.size} bytes`,
          );

          const randomName = Array(32)
            .fill(null)
            .map(() => Math.floor(Math.random() * 16).toString(16))
            .join('');
          const filename = `${randomName}.png`;
          const outputPath = path.join('./uploads', filename);

          this.logger.debug(`Creating uploads directory if it doesn't exist`);
          await fs.mkdir('./uploads', { recursive: true });

          this.logger.debug(`Converting image to PNG format: ${filename}`);
          await sharp(req.file.buffer).png().toFile(outputPath);

          // Overwrite file data
          req.file.filename = filename;
          req.file.path = outputPath;
          req.file.mimetype = 'image/png';

          this.logger.log(`Image processed successfully: ${filename}`);
        } else {
          this.logger.debug('No file uploaded');
        }

        return next.handle();
      } catch (error) {
        this.logger.error(
          `Error processing image upload: ${error.message}`,
          error.stack,
        );
        throw error;
      }
    }
  }

  return mixin(SharpImageInterceptor);
}

export function UploadImageInterceptor(fieldName = 'file') {
  return applyDecorators(
    UseInterceptors(createUploadImageInterceptor(fieldName)),
  );
}
