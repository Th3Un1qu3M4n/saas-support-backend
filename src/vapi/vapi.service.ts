import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { VapiAccount, VapiAccountDocument } from './schemas/vapi-account.schema';

@Injectable()
export class VapiService {
  constructor(
    @InjectModel(VapiAccount.name) private vapiModel: Model<VapiAccountDocument>,
  ) {}

  async connect(orgId: string, apiKey: string, role: string) {
    if (role !== 'org:admin') {
      throw new ForbiddenException('Only admins can connect a VAPI account');
    }

    return this.vapiModel.findOneAndUpdate(
      { orgId },
      { apiKey },
      { upsert: true, new: true }
    );
  }

  async get(orgId: string) {
    const account = await this.vapiModel.findOne({ orgId });
    if (!account) {
      throw new NotFoundException('No VAPI account connected for this org');
    }
    console.log('decryptedKey',account.getDecryptedKey() )
    const decryptedKey = account.getDecryptedKey()
    return {account, lastDigitsOfKey: decryptedKey?.slice(decryptedKey?.length-4, decryptedKey?.length)};
  }
}
