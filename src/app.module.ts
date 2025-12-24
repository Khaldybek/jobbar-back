import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { join } from 'path';
import * as jwt from 'jsonwebtoken';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { ResumesModule } from './resumes/resumes.module';
import { VacanciesModule } from './vacancies/vacancies.module';
import { ApplicationsModule } from './applications/applications.module';
import { ChatModule } from './chat/chat.module';
import { UploadModule } from './upload/upload.module';
import { AdminModule } from './admin/admin.module';
import { PubSubModule } from './subscriptions/pubsub.module';
import databaseConfig from './config/database.config';
import jwtConfig from './config/jwt.config';
import multerConfig from './config/multer.config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [databaseConfig, jwtConfig, multerConfig],
    }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        uri: configService.get<string>('database.uri'),
      }),
      inject: [ConfigService],
    }),
    GraphQLModule.forRootAsync<ApolloDriverConfig>({
      driver: ApolloDriver,
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => {
        const jwtSecret = configService.get<string>('jwt.secret') || 'default-secret';
        
        return {
          autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
          sortSchema: true,
          playground: true,
          introspection: true,
          subscriptions: {
            'graphql-ws': {
              onConnect: async (context: any) => {
                const { connectionParams, extra } = context;
                let authHeader = connectionParams?.authorization || connectionParams?.Authorization;
                
                console.log('🔌 WebSocket onConnect:', {
                  hasAuth: !!authHeader,
                });
                
                // Убеждаемся, что токен имеет префикс "Bearer"
                if (authHeader && !authHeader.startsWith('Bearer ')) {
                  authHeader = `Bearer ${authHeader}`;
                }
                
                let user = null;
                
                // Извлекаем и декодируем JWT токен
                if (authHeader && authHeader !== 'Bearer ') {
                  const token = authHeader.replace('Bearer ', '');
                  try {
                    const decoded = jwt.verify(token, jwtSecret) as any;
                    user = decoded;
                    
                    console.log('✅ User authenticated for WebSocket:', {
                      userId: decoded.sub || decoded._id,
                      email: decoded.email,
                      role: decoded.role,
                    });
                    
                    // Сохраняем user в extra для доступа через context.connection.context
                    extra.user = user;
                  } catch (err: any) {
                    console.error('❌ JWT verification failed:', err.message);
                  }
                }
                
                // Возвращаем контекст с user и headers
                return { 
                  user,
                  req: { 
                    user,
                    headers: {
                      authorization: authHeader || '',
                    },
                  } 
                };
              },
              onSubscribe: (context: any, message: any) => {
                // Этот callback вызывается при каждой новой подписке
                // Здесь можно модифицировать контекст для конкретной подписки
                const { extra } = context;
                
                console.log('📬 onSubscribe called:', {
                  hasExtra: !!extra,
                  hasExtraUser: !!extra?.user,
                  extraUser: extra?.user?.email,
                });
                
                // Важно: не возвращаем ничего, это изменит поведение
                // Просто логируем для отладки
              },
            },
          },
          context: (context: any) => {
            const { req, connection, extra } = context;
            
            console.log('📦 GraphQL context called:', {
              hasReq: !!req,
              hasConnection: !!connection,
              hasExtra: !!extra,
              contextKeys: Object.keys(context),
            });
            
            if (connection) {
              // Для подписок используем контекст из onConnect
              // Важно: user должен быть доступен через connection.context.user
              const user = connection.context?.user || extra?.user;
              
              console.log('📦 GraphQL context for subscription:', {
                hasConnection: !!connection,
                hasExtra: !!extra,
                connectionContextKeys: connection.context ? Object.keys(connection.context) : [],
                connectionContextUser: connection.context?.user,
                extraUser: extra?.user,
                resolvedUser: user,
              });
              
              return { 
                req: {
                  user,
                  headers: connection.context?.req?.headers || {},
                },
                connection: {
                  context: {
                    user,
                  }
                },
                user, // Добавляем user в корень контекста для удобства
              };
            }
            
            // Для HTTP queries/mutations
            return { req: req || { headers: {} } };
          },
          plugins: [],
        };
      },
      inject: [ConfigService],
    }),
    PubSubModule,
    UsersModule,
    AuthModule,
    ResumesModule,
    VacanciesModule,
    ApplicationsModule,
    ChatModule,
    UploadModule,
    AdminModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
