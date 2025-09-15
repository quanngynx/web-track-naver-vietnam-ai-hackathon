import {
  Body,
  Controller,
  Headers,
  HttpCode,
  HttpStatus,
  Post,
  UsePipes,
  BadRequestException,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import {
  LoginSchema,
  RegisterSchema,
  LogoutSchema,
  type LoginDto,
  type RegisterDto,
  type LogoutDto,
} from './dto/auth.dto';

type Tokens = { accessToken: string; refreshToken: string };
type RegisterResponse = {
  message: string;
  status: number;
  metadata: {
    code: number;
    metadata: {
      user: { id: string; userName: string; email: string };
      tokens: Tokens;
    };
  };
};

type LoginResponse = {
  message: string;
  status: number;
  metadata: {
    user: { userName: string; email: string; roleId: string };
    tokens: Tokens;
  };
};

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @UsePipes(new ZodValidationPipe(RegisterSchema))
  async register(@Body() body: RegisterDto): Promise<RegisterResponse> {
    const result = await this.authService.register(body);
    return result as RegisterResponse;
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ZodValidationPipe(LoginSchema))
  async login(@Body() body: LoginDto): Promise<LoginResponse> {
    const result = await this.authService.login(body);
    return result as LoginResponse;
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ZodValidationPipe(LogoutSchema))
  async logout(@Body() body: LogoutDto) {
    await this.authService.logout(body.userId, body.refreshToken);
    return { message: 'OK', status: 200 };
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(@Headers() headers: Record<string, string | undefined>) {
    const userId = headers['x-user-id'];
    const refreshToken = headers['x-refresh-token'];
    if (!userId || !refreshToken) {
      throw new BadRequestException(
        'Missing user`s id or refresh`s token header',
      );
    }
    return this.authService.refreshTokens(userId, refreshToken);
  }
}
