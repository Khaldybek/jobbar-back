import { Resolver, Mutation, Args, InputType, Field } from '@nestjs/graphql';
import { UseGuards, BadRequestException } from '@nestjs/common';
import { UploadService } from './upload.service';
import { UsersService } from '../users/users.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { join } from 'path';
import * as fs from 'fs';

@InputType()
class FileUploadInput {
  @Field()
  filename: string;

  @Field()
  mimetype: string;

  @Field()
  base64: string;
}

@Resolver()
export class UploadResolver {
  constructor(
    private readonly uploadService: UploadService,
    private readonly usersService: UsersService,
  ) {}

  @Mutation(() => String)
  @UseGuards(JwtAuthGuard)
  async uploadAvatar(
    @Args('file') fileInput: FileUploadInput,
    @CurrentUser() user: any,
  ): Promise<string> {
    const { filename, mimetype, base64 } = fileInput;
    
    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(mimetype)) {
      throw new BadRequestException('Invalid file type. Only images are allowed.');
    }

    // Decode base64
    const base64Data = base64.replace(/^data:.*,/, '');
    const buffer = Buffer.from(base64Data, 'base64');

    // Validate file size (5MB)
    const maxSize = 5 * 1024 * 1024;
    if (buffer.length > maxSize) {
      throw new BadRequestException('File size exceeds 5MB');
    }

    const ext = filename.substring(filename.lastIndexOf('.'));
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
    const filePath = join(process.cwd(), 'uploads', 'avatars', uniqueName);
    const avatarPath = `/uploads/avatars/${uniqueName}`;
    
    // Ensure directory exists
    const dir = join(process.cwd(), 'uploads', 'avatars');
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    // Get current user to check for old avatar
    const currentUser = await this.usersService.findOne(user._id.toString());
    
    // Delete old avatar if exists
    if (currentUser.avatar && currentUser.avatar.startsWith('/uploads/avatars/')) {
      const oldAvatarPath = join(process.cwd(), currentUser.avatar);
      if (fs.existsSync(oldAvatarPath)) {
        try {
          fs.unlinkSync(oldAvatarPath);
        } catch (error) {
          console.error('Error deleting old avatar:', error);
          // Не прерываем процесс, если не удалось удалить старый файл
        }
      }
    }

    // Write new file
    fs.writeFileSync(filePath, buffer);

    // Update user's avatar in database
    await this.usersService.update(user._id.toString(), { avatar: avatarPath });

    return avatarPath;
  }

  @Mutation(() => String)
  @UseGuards(JwtAuthGuard)
  async uploadDocument(
    @Args('file') fileInput: FileUploadInput,
  ): Promise<string> {
    const { filename, mimetype, base64 } = fileInput;
    
    // Validate file type
    const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowedTypes.includes(mimetype)) {
      throw new BadRequestException('Invalid file type. Only PDF and DOC files are allowed.');
    }

    // Decode base64
    const base64Data = base64.replace(/^data:.*,/, '');
    const buffer = Buffer.from(base64Data, 'base64');

    // Validate file size (10MB)
    const maxSize = 10 * 1024 * 1024;
    if (buffer.length > maxSize) {
      throw new BadRequestException('File size exceeds 10MB');
    }

    const ext = filename.substring(filename.lastIndexOf('.'));
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
    const filePath = join(process.cwd(), 'uploads', 'documents', uniqueName);
    
    // Ensure directory exists
    const dir = join(process.cwd(), 'uploads', 'documents');
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    // Write file
    fs.writeFileSync(filePath, buffer);

    return `/uploads/documents/${uniqueName}`;
  }
}

