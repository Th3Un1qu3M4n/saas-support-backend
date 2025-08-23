import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, UpdateQuery } from 'mongoose';
import { encrypt, decrypt } from '../utils/crypto.util';
import { ConfigService } from '@nestjs/config';

export interface VapiAccountDocument extends Document {
  orgId: string;
  apiKey: string;
  getDecryptedKey: () => string;
}

@Schema({ timestamps: true })
export class VapiAccount extends Document {
  @Prop({ required: true, unique: true })
  orgId: string;

  @Prop({ required: true })
  apiKey: string;
}

export const VapiAccountSchema = SchemaFactory.createForClass(VapiAccount);


// Attach hooks & methods
VapiAccountSchema.pre('save', function (next) {
  const configService = new ConfigService(); // new instance works here
  const secret = configService.get<string>('VAPI_SECRET');

  if (this.isModified('apiKey')) {
    this.apiKey = encrypt(this.apiKey, secret);
  }
  next();
});

VapiAccountSchema.pre('findOneAndUpdate', function (next) {
  const update = this.getUpdate() as UpdateQuery<any>;

  if (update) {
    const configService = new ConfigService();
    const secret = configService.get<string>('VAPI_SECRET');

    // If apiKey is directly in update
    if ((update as any).apiKey) {
      (update as any).apiKey = encrypt((update as any).apiKey, secret);
    }

    // If apiKey is inside $set
    if (update.$set && (update.$set as any).apiKey) {
      update.$set.apiKey = encrypt(update.$set.apiKey, secret);
    }

    this.setUpdate(update);
  }

  next();
});

// Decrypt transparently when calling a helper
VapiAccountSchema.methods.getDecryptedKey = function (): string {
  const configService = new ConfigService();
  const secret = configService.get<string>('VAPI_SECRET');
  return decrypt(this.apiKey, secret);
};
