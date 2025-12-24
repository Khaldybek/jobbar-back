import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';

export const CurrentUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const gqlCtx = GqlExecutionContext.create(ctx);
    const context = gqlCtx.getContext();
    
    // Для WebSocket subscriptions
    if (context.connection) {
      return context.user || context.connection.context.user || context.req?.user;
    }
    
    // Для HTTP queries/mutations
    return context.req?.user;
  },
);

