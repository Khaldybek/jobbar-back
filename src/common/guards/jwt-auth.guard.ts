import { Injectable, ExecutionContext } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  getRequest(context: ExecutionContext) {
    const ctx = GqlExecutionContext.create(context);
    const gqlContext = ctx.getContext();
    
    // Для WebSocket subscriptions
    if (gqlContext.connection) {
      return gqlContext.connection.context.req || gqlContext.req;
    }
    
    // Для HTTP queries/mutations
    const req = gqlContext.req;
    
    // Для подписок убеждаемся, что req и headers существуют
    if (!req) {
      return { headers: { authorization: '' } };
    }
    
    if (!req.headers) {
      req.headers = { authorization: '' };
    }
    
    // Убеждаемся, что authorization всегда есть (хотя бы пустая строка)
    if (!req.headers.authorization) {
      req.headers.authorization = '';
    }
    
    // Убеждаемся, что токен имеет префикс "Bearer" для правильной работы ExtractJwt
    if (req.headers.authorization && !req.headers.authorization.startsWith('Bearer ')) {
      req.headers.authorization = `Bearer ${req.headers.authorization}`;
    }
    
    // Логируем для отладки (только для подписок)
    const info = ctx.getInfo();
    const isSubscription = info && 
      ((info as any).operation?.operation === 'subscription' || 
       (info as any).fieldName === 'applicationCreated' || 
       (info as any).fieldName === 'applicationStatusChanged' ||
       (info as any).fieldName === 'messageCreated');
    
    if (isSubscription && req.headers.authorization) {
      const hasToken = req.headers.authorization && req.headers.authorization !== '' && req.headers.authorization !== 'Bearer ';
      console.log(`[JwtAuthGuard] Subscription auth - hasToken: ${hasToken}, user: ${req.user?.email || 'none'}`);
    }
    
    return req;
  }
  
  // Переопределяем canActivate для обработки ошибок аутентификации
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const ctx = GqlExecutionContext.create(context);
    const info = ctx.getInfo();
    
    // Проверяем, является ли это subscription
    const isSubscription = info && 
      ((info as any).operation?.operation === 'subscription' || 
       (info as any).fieldName === 'applicationCreated' || 
       (info as any).fieldName === 'applicationStatusChanged' ||
       (info as any).fieldName === 'messageCreated');
    
    // Для WebSocket subscriptions проверяем, есть ли уже user в контексте
    const gqlContext = ctx.getContext();
    if (isSubscription && gqlContext.user) {
      console.log('[JwtAuthGuard] User already authenticated via WebSocket:', gqlContext.user.email);
      // User уже авторизован через onConnect
      return true;
    }
    
    try {
      const result = await super.canActivate(context);
      return result as boolean;
    } catch (error: any) {
      // Для подписок разрешаем подключение даже если аутентификация не удалась
      // Фильтр подписки потом отфильтрует события для неавторизованных пользователей
      if (isSubscription) {
        // Разрешаем подключение, но user не будет установлен
        // Фильтр подписки проверит наличие user и отфильтрует события
        // Логируем только если токен был передан, но невалиден
        const req = this.getRequest(context);
        if (req.headers?.authorization && req.headers.authorization !== '' && req.headers.authorization !== 'Bearer ') {
          console.log('Subscription auth failed, but allowing connection. Filter will handle authorization.');
        }
        return true;
      }
      
      // Для queries и mutations выбрасываем ошибку
      throw error;
    }
  }
  
  // Переопределяем handleRequest для установки user даже при ошибке для подписок
  handleRequest(err: any, user: any, info: any, context: ExecutionContext) {
    const ctx = GqlExecutionContext.create(context);
    const gqlInfo = ctx.getInfo();
    const isSubscription = gqlInfo && 
      ((gqlInfo as any).operation?.operation === 'subscription' || 
       (gqlInfo as any).fieldName === 'applicationCreated' || 
       (gqlInfo as any).fieldName === 'applicationStatusChanged' ||
       (gqlInfo as any).fieldName === 'messageCreated');
    
    // Для подписок
    if (isSubscription) {
      // Проверяем, есть ли user в контексте (от onConnect)
      const gqlContext = ctx.getContext();
      const contextUser = gqlContext.user || gqlContext.req?.user;
      
      if (contextUser) {
        console.log(`[JwtAuthGuard] Using user from WebSocket context: ${contextUser.email}, role: ${contextUser.role}`);
        return contextUser;
      }
      
      if (err) {
        // Если есть ошибка, логируем и возвращаем undefined
        console.log(`[JwtAuthGuard] Subscription auth error: ${err.message || err}`);
        return undefined;
      }
      if (user) {
        // Если user установлен, логируем успех
        console.log(`[JwtAuthGuard] Subscription auth success - user: ${user.email}, role: ${user.role}`);
        // Устанавливаем user в контекст
        const req = this.getRequest(context);
        req.user = user;
        return user;
      }
      // Если нет user и нет ошибки, возвращаем undefined
      return undefined;
    }
    
    // Для обычных запросов используем стандартную обработку
    if (err || !user) {
      throw err || new Error('Unauthorized');
    }
    return user;
  }
}

