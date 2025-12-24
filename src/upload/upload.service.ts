import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class UploadService {
  constructor(private configService: ConfigService) {
    this.ensureUploadDirectories();
  }

  private ensureUploadDirectories() {
    const uploadDest = this.configService.get<string>('multer.dest') || './uploads';
    const avatarsDir = path.join(uploadDest, 'avatars');
    const documentsDir = path.join(uploadDest, 'documents');

    if (!fs.existsSync(avatarsDir)) {
      fs.mkdirSync(avatarsDir, { recursive: true });
    }
    if (!fs.existsSync(documentsDir)) {
      fs.mkdirSync(documentsDir, { recursive: true });
    }
  }

  async saveFile(file: Express.Multer.File, subfolder: 'avatars' | 'documents'): Promise<string> {
    if (!file) {
      throw new BadRequestException('No file provided');
    }

    const uploadDest = this.configService.get<string>('multer.dest') || './uploads';
    const folderPath = path.join(uploadDest, subfolder);
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`;
    const filePath = path.join(folderPath, uniqueName);

    fs.writeFileSync(filePath, file.buffer);

    return `/uploads/${subfolder}/${uniqueName}`;
  }

  async deleteFile(filePath: string): Promise<void> {
    if (filePath && filePath.startsWith('/uploads/')) {
      const fullPath = path.join(process.cwd(), filePath);
      if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
      }
    }
  }

  validateFile(file: Express.Multer.File, allowedTypes: string[], maxSize: number): void {
    if (!file) {
      throw new BadRequestException('No file provided');
    }

    if (!allowedTypes.includes(file.mimetype)) {
      throw new BadRequestException(`File type ${file.mimetype} is not allowed`);
    }

    if (file.size > maxSize) {
      throw new BadRequestException(`File size exceeds maximum allowed size of ${maxSize} bytes`);
    }
  }
}

