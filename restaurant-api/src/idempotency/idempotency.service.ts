import { Injectable, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { IdempotencyKey, IdempotencyKeyDocument } from './idempotency-key.schema';

@Injectable()
export class IdempotencyService {
  constructor(
    @InjectModel(IdempotencyKey.name)
    private idempotencyKeyModel: Model<IdempotencyKeyDocument>,
  ) {}

  async checkOrStore(key: string, orderId: string): Promise<string | null> {
    try {
      // Try to find existing key
      const existing = await this.idempotencyKeyModel.findOne({ key }).exec();
      
      if (existing) {
        // Return existing orderId (idempotent response)
        return existing.orderId;
      }

      // Store new key-orderId mapping
      await this.idempotencyKeyModel.create({ key, orderId });
      return null; // Indicates this is a new request
    } catch (error) {
      // Handle race condition (duplicate key error)
      if (error.code === 11000) {
        const existing = await this.idempotencyKeyModel.findOne({ key }).exec();
        return existing?.orderId || null;
      }
      throw error;
    }
  }

  async getOrderId(key: string): Promise<string | null> {
    const record = await this.idempotencyKeyModel.findOne({ key }).exec();
    return record?.orderId || null;
  }

  async cleanup(): Promise<void> {
    // TTL index handles automatic cleanup, but this can be used for manual cleanup
    const expiredDate = new Date(Date.now() - 86400000); // 24 hours ago
    await this.idempotencyKeyModel.deleteMany({
      createdAt: { $lt: expiredDate },
    }).exec();
  }
}
