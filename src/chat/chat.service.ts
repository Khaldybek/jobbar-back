import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Chat, ChatDocument } from './schemas/chat.schema';
import { Message, MessageDocument } from './schemas/message.schema';
import { CreateMessageDto } from './dto/create-message.dto';
import { ApplicationsService } from '../applications/applications.service';

@Injectable()
export class ChatService {
  constructor(
    @InjectModel(Chat.name) private chatModel: Model<ChatDocument>,
    @InjectModel(Message.name) private messageModel: Model<MessageDocument>,
    private applicationsService: ApplicationsService,
  ) {}

  /**
   * Получить или создать чат для принятого отклика
   * Чат можно создать только если отклик имеет status: 'accepted'
   */
  async getOrCreateChat(applicationId: string, userId: string): Promise<ChatDocument> {
    // Проверяем отклик
    const application = await this.applicationsService.findOne(applicationId) as any;
    
    // Проверяем, что пользователь является участником
    if (application.employerId.toString() !== userId && application.jobseekerId.toString() !== userId) {
      throw new ForbiddenException('You are not a participant of this application');
    }

    // Проверяем, что отклик принят
    if (application.status !== 'accepted') {
      throw new BadRequestException('Chat can only be created for accepted applications');
    }

    // Ищем существующий чат
    let chat = await this.chatModel.findOne({ 
      applicationId, 
      isDeleted: false 
    }).exec();

    // Если чата нет, создаем новый
    if (!chat) {
      chat = new this.chatModel({
        applicationId,
        employerId: application.employerId,
        jobseekerId: application.jobseekerId,
      });
      await chat.save();
    }

    return chat;
  }

  /**
   * Получить чат по ID отклика
   */
  async getChatByApplicationId(applicationId: string, userId: string): Promise<ChatDocument | null> {
    const application = await this.applicationsService.findOne(applicationId) as any;
    
    // Проверяем, что пользователь является участником
    if (application.employerId.toString() !== userId && application.jobseekerId.toString() !== userId) {
      throw new ForbiddenException('You are not a participant of this application');
    }

    const chat = await this.chatModel.findOne({ 
      applicationId, 
      isDeleted: false 
    }).exec();

    return chat;
  }

  /**
   * Получить все чаты пользователя
   */
  async getUserChats(userId: string): Promise<ChatDocument[]> {
    return this.chatModel.find({
      $or: [
        { employerId: userId },
        { jobseekerId: userId },
      ],
      isDeleted: false,
    }).exec();
  }

  /**
   * Создать сообщение в чате
   */
  async createMessage(createMessageDto: CreateMessageDto, senderId: string): Promise<MessageDocument> {
    // Получаем или создаем чат
    const chat = await this.getOrCreateChat(createMessageDto.applicationId, senderId);

    // Проверяем, что отправитель является участником чата
    if (chat.employerId.toString() !== senderId && chat.jobseekerId.toString() !== senderId) {
      throw new ForbiddenException('You are not a participant of this chat');
    }

    // Создаем сообщение
    const message = new this.messageModel({
      chatId: chat._id,
      senderId,
      text: createMessageDto.text,
    });

    return message.save();
  }

  /**
   * Получить сообщения чата
   */
  async getChatMessages(applicationId: string, userId: string): Promise<MessageDocument[]> {
    const chat = await this.getChatByApplicationId(applicationId, userId);
    
    if (!chat) {
      // Если чата нет, но отклик принят, создаем чат
      const application = await this.applicationsService.findOne(applicationId) as any;
      if (application.status === 'accepted') {
        const newChat = await this.getOrCreateChat(applicationId, userId);
        return this.messageModel.find({
          chatId: newChat._id,
          isDeleted: false,
        }).sort({ createdAt: 1 }).exec();
      }
      throw new NotFoundException('Chat not found. Application must be accepted first.');
    }

    return this.messageModel.find({
      chatId: chat._id,
      isDeleted: false,
    }).sort({ createdAt: 1 }).exec();
  }

  /**
   * Отметить сообщения как прочитанные
   */
  async markMessagesAsRead(applicationId: string, userId: string): Promise<void> {
    const chat = await this.getChatByApplicationId(applicationId, userId);
    
    if (!chat) {
      return;
    }

    // Отмечаем как прочитанные все сообщения, которые не отправил текущий пользователь
    await this.messageModel.updateMany(
      {
        chatId: chat._id,
        senderId: { $ne: userId },
        isRead: false,
        isDeleted: false,
      },
      { isRead: true }
    ).exec();
  }

  /**
   * Удалить сообщение
   */
  async deleteMessage(messageId: string, userId: string): Promise<MessageDocument> {
    const message = await this.messageModel.findById(messageId).exec();
    
    if (!message || message.isDeleted) {
      throw new NotFoundException('Message not found');
    }

    // Проверяем, что пользователь является отправителем
    if (message.senderId.toString() !== userId) {
      throw new ForbiddenException('You can only delete your own messages');
    }

    message.isDeleted = true;
    return message.save();
  }
}

