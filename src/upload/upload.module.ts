import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { UploadService } from './upload.service';
import { UploadResolver } from './upload.resolver';
import { UsersModule } from '../users/users.module';
import multerConfig from '../config/multer.config';

@Module({
  imports: [
    ConfigModule.forFeature(multerConfig),
    UsersModule,
  ],
  providers: [UploadService, UploadResolver],
  exports: [UploadService],
})
export class UploadModule {}

