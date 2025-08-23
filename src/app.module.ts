import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { LoggerModule } from 'nestjs-pino';
import { MongooseModule } from '@nestjs/mongoose';
import { UserModule } from './users/user.module'; // Import UserModule
import { ClerkClientProvider } from './providers/clerk-client.provider';
import { APP_GUARD } from '@nestjs/core';
import { ClerkAuthGuard } from './auth/guards/clerk.guard';
import { AuthModule } from './auth/auth.module';
import { VapiModule } from './vapi/vapi.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    LoggerModule.forRoot({
      pinoHttp: {
       transport:
      process.env.NODE_ENV !== 'production'
        ? { target: 'pino-pretty', options: { colorize: true } }
        : undefined, // in prod, keep raw JSON logs
        // 👇 only log what you need
        serializers: {
          req(req) {
            return {
              method: req.method,
              url: req.url,
              // exclude headers/body to avoid leaking sensitive data
            };
          },
          res(res) {
            return {
              statusCode: res.statusCode,
            };
          },
        },
        // 👇 optionally, ignore specific routes
        // autoLogging: {
        //   ignorePaths: ['/health', '/metrics'],
        // },
      },
    }),
    MongooseModule.forRootAsync({
      useFactory: () => ({
        uri: process.env.MONGO_DB_URI,
        
      }),
    }),
    AuthModule,
    UserModule,
    VapiModule,
  ],
  controllers: [AppController],
  providers: [AppService,
    ClerkClientProvider,
    {
          provide: APP_GUARD,
          useClass: ClerkAuthGuard,
        }
  ],
})
export class AppModule {}
