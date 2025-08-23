import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { VapiController } from './vapi.controller';
import { VapiService } from './vapi.service';
import { VapiAccount,VapiAccountSchema } from './schemas/vapi-account.schema';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [ConfigModule,MongooseModule.forFeature([{ name: VapiAccount.name, schema: VapiAccountSchema }])],
  controllers: [VapiController],
  providers: [VapiService],
})
export class VapiModule {}
