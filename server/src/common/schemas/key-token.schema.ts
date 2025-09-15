import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

export type KeyTokenDocument = {
  _id: string;
  privateKey: string;
  publicKey: string;
  refreshToken: string;
  refreshTokenUsed: unknown;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
};

@Schema({ timestamps: true })
export class KeyToken {
  @Prop({ required: true })
  privateKey: string;

  @Prop({ required: true })
  publicKey: string;

  @Prop({ required: true })
  refreshToken: string;

  @Prop({ type: Object, default: [] })
  refreshTokenUsed: unknown;

  @Prop({ required: true, index: true, unique: true })
  userId: string;
}

export const KeyTokenSchema = SchemaFactory.createForClass(KeyToken);

KeyTokenSchema.index({ userId: 1 });
