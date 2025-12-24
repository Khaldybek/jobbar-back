import { Resolver, Query, Mutation, Args, ID, Subscription } from '@nestjs/graphql';
import { UseGuards, Inject } from '@nestjs/common';
import { PubSub } from 'graphql-subscriptions';
import { ChatService } from './chat.service';
import { Chat } from './entities/chat.entity';
import { Message } from './entities/message.entity';
import { CreateMessageDto } from './dto/create-message.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Resolver(() => Message)
export class ChatResolver {
  constructor(
    private readonly chatService: ChatService,
    @Inject('PUB_SUB') private readonly pubSub: PubSub,
  ) {}

  /**
   * Получить чат по ID отклика
   */
  @Query(() => Chat, { nullable: true })
  @UseGuards(JwtAuthGuard)
  async getChat(
    @Args('applicationId', { type: () => ID }) applicationId: string,
    @CurrentUser() user: any,
  ): Promise<Chat | null> {
    const chat = await this.chatService.getChatByApplicationId(applicationId, user._id);
    return chat as any;
  }

  /**
   * Получить все чаты пользователя
   */
  @Query(() => [Chat])
  @UseGuards(JwtAuthGuard)
  async myChats(@CurrentUser() user: any): Promise<Chat[]> {
    const chats = await this.chatService.getUserChats(user._id);
    return chats as any;
  }

  /**
   * Получить сообщения чата
   */
  @Query(() => [Message])
  @UseGuards(JwtAuthGuard)
  async getMessages(
    @Args('applicationId', { type: () => ID }) applicationId: string,
    @CurrentUser() user: any,
  ): Promise<Message[]> {
    const messages = await this.chatService.getChatMessages(applicationId, user._id);
    // Отмечаем сообщения как прочитанные
    await this.chatService.markMessagesAsRead(applicationId, user._id);
    return messages as any;
  }

  /**
   * Создать сообщение
   */
  @Mutation(() => Message)
  @UseGuards(JwtAuthGuard)
  async sendMessage(
    @Args('input') createMessageDto: CreateMessageDto,
    @CurrentUser() user: any,
  ): Promise<Message> {
    const message = await this.chatService.createMessage(createMessageDto, user._id);
    
    // Получаем чат для передачи информации об участниках
    const chat = await this.chatService.getChatByApplicationId(createMessageDto.applicationId, user._id);
    
    // Преобразуем Mongoose документ в объект для публикации
    const messageObj = (message as any).toObject ? (message as any).toObject() : message;
    
    // Публикуем событие для real-time обновления
    await this.pubSub.publish(`messageCreated_${createMessageDto.applicationId}`, {
      messageCreated: {
        ...messageObj,
        _id: (message as any)._id?.toString() || (message as any).id,
        chatId: (message as any).chatId?.toString() || messageObj.chatId,
        senderId: (message as any).senderId?.toString() || messageObj.senderId,
        applicationId: createMessageDto.applicationId,
        employerId: chat ? (chat as any).employerId?.toString() : null,
        jobseekerId: chat ? (chat as any).jobseekerId?.toString() : null,
      },
    });
    
    console.log('🔔 Published messageCreated event for applicationId:', createMessageDto.applicationId);
    
    return message as any;
  }

  /**
   * Удалить сообщение
   */
  @Mutation(() => Message)
  @UseGuards(JwtAuthGuard)
  async deleteMessage(
    @Args('id', { type: () => ID }) id: string,
    @CurrentUser() user: any,
  ): Promise<Message> {
    return this.chatService.deleteMessage(id, user._id) as any;
  }

  /**
   * Отметить сообщения как прочитанные
   */
  @Mutation(() => Boolean)
  @UseGuards(JwtAuthGuard)
  async markMessagesAsRead(
    @Args('applicationId', { type: () => ID }) applicationId: string,
    @CurrentUser() user: any,
  ): Promise<boolean> {
    await this.chatService.markMessagesAsRead(applicationId, user._id);
    return true;
  }

  /**
   * Real-time подписка на новые сообщения
   * 
   * ВРЕМЕННО БЕЗ FILTER - для отладки
   * После того как заработает, добавим filter обратно
   */
  @Subscription(() => Message)
  messageCreated(
    @Args('applicationId', { type: () => ID }) applicationId: string,
  ) {
    console.log('👂 Subscription created for applicationId:', applicationId);
    return this.pubSub.asyncIterator(`messageCreated_${applicationId}`);
  }
}

