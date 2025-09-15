import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from '../../common/schemas/user.schema';
import {
  KeyToken,
  KeyTokenDocument,
} from '../../common/schemas/key-token.schema';
import bcrypt from 'bcrypt';
import { generateKeyPairSync, sign } from 'crypto';

type Tokens = { accessToken: string; refreshToken: string };

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    @InjectModel(KeyToken.name)
    private readonly keyTokenModel: Model<KeyTokenDocument>,
  ) {}

  private generateKeyPair() {
    const { privateKey, publicKey } = generateKeyPairSync('rsa', {
      modulusLength: 2048,
      publicKeyEncoding: { type: 'pkcs1', format: 'pem' },
      privateKeyEncoding: { type: 'pkcs1', format: 'pem' },
    });
    return { privateKey, publicKey };
  }

  private signJwt(
    payload: Record<string, unknown>,
    privateKey: string,
    expiresInSeconds: number,
  ): string {
    const now = Math.floor(Date.now() / 1000);
    const claims = { ...payload, iat: now, exp: now + expiresInSeconds };
    const header = Buffer.from(
      JSON.stringify({ alg: 'RS256', typ: 'JWT' }),
    ).toString('base64url');
    const body = Buffer.from(JSON.stringify(claims)).toString('base64url');
    const data = `${header}.${body}`;
    const signature = sign(
      'RSA-SHA256',
      Buffer.from(data),
      privateKey,
    ).toString('base64url');
    return `${data}.${signature}`;
  }

  async register(body: { userName: string; email: string; password: string }) {
    const passwordHash = await bcrypt.hash(body.password, 10);
    const user = await this.userModel.create({
      name: body.userName,
      email: body.email,
      passwordHash,
    });

    const { privateKey, publicKey } = this.generateKeyPair();
    const tokens = this.issueTokens(
      { userId: user._id, email: user.email },
      privateKey,
    );

    await this.keyTokenModel.findOneAndUpdate(
      { userId: user._id },
      {
        privateKey,
        publicKey,
        refreshToken: tokens.refreshToken,
        refreshTokenUsed: [],
      },
      { upsert: true, new: true },
    );

    return {
      message: 'Success',
      status: 200,
      metadata: {
        code: 201,
        metadata: {
          user: { id: user._id, userName: user.name, email: user.email },
          tokens,
        },
      },
    };
  }

  async login(body: { email: string; password: string }) {
    const user = await this.userModel.findOne({ email: body.email });
    if (!user) throw new UnauthorizedException('Invalid credentials');

    const ok = await bcrypt.compare(body.password, user.passwordHash);
    if (!ok) throw new UnauthorizedException('Invalid credentials');

    const kp = await this.keyTokenModel.findOne({ userId: user._id });
    const { privateKey, publicKey } = kp ?? this.generateKeyPair();

    const tokens = this.issueTokens({ email: user.email }, privateKey);

    await this.keyTokenModel.findOneAndUpdate(
      { userId: user._id },
      { privateKey, publicKey, refreshToken: tokens.refreshToken },
      { upsert: true, new: true },
    );

    return {
      message: 'OK',
      status: 200,
      metadata: {
        user: { userName: user.name, email: user.email, roleId: 'admin' },
        tokens,
      },
    };
  }

  async logout(userId: string, refreshToken: string) {
    await this.keyTokenModel.updateOne(
      { userId },
      { $set: { refreshToken: '' }, $push: { refreshTokenUsed: refreshToken } },
    );
  }

  private issueTokens(
    payload: Record<string, unknown>,
    privateKey: string,
  ): Tokens {
    const accessToken = this.signJwt(payload, privateKey, 60 * 60);
    const refreshToken = this.signJwt(payload, privateKey, 60 * 60 * 8);
    return { accessToken, refreshToken };
  }

  async refreshTokens(userId: string, refreshToken: string) {
    const store = await this.keyTokenModel.findOne({ userId });
    if (!store || !store.refreshToken) {
      throw new UnauthorizedException('No session');
    }

    // Prevent reuse
    const used = Array.isArray(store.refreshTokenUsed)
      ? (store.refreshTokenUsed as string[])
      : [];
    if (used.includes(refreshToken) || store.refreshToken !== refreshToken) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    // rotate tokens
    const { privateKey } = store;
    const tokens = this.issueTokens({ userId }, privateKey);
    store.refreshToken = tokens.refreshToken;
    store.refreshTokenUsed = [...used, refreshToken];
    await store.save();

    return {
      message: 'OK',
      status: 200,
      metadata: { tokens },
    };
  }
}
