import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './modules/prisma/prisma.module';
import { NodeModule } from './modules/node/node.module';
import { CartModule } from './modules/cart/cart.module';
import { OrderModule } from './modules/order/order.module';
import { BookmarkModule } from './modules/bookmark/bookmark.module';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './modules/auth/auth.module';
import jwtConfig from './config/jwt.config';
import mailerConfig from './config/mailer.config';
import { UserModule } from './modules/user/user.module';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';

@Module({
  imports: [
    ThrottlerModule.forRoot({
      throttlers:[
        {
          ttl:6000,
          limit:10,
        }
      ]
    }),
    ConfigModule.forRoot({
    isGlobal: true,
    load:[jwtConfig, mailerConfig]
  }),AuthModule,UserModule, PrismaModule, NodeModule, CartModule, OrderModule, BookmarkModule],
  controllers: [AppController],
  providers: [AppService, {
    provide: 'APP_GUARD',
    useClass: ThrottlerGuard,
  }],
})
export class AppModule { }
