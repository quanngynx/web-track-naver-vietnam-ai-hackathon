import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  NotFoundException,
  UsePipes,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { ZodValidationPipe } from '../../common/pipes';
import type {
  CreateUserDto,
  UpdateUserDto,
  UserResponseDto,
  UserParamsDto,
} from './dto';
import { CreateUserSchema, UpdateUserSchema, UserParamsSchema } from './dto';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @UsePipes(new ZodValidationPipe(CreateUserSchema))
  async create(@Body() createUserDto: CreateUserDto): Promise<UserResponseDto> {
    return await this.usersService.create(createUserDto);
  }

  @Get()
  async findAll(): Promise<UserResponseDto[]> {
    return await this.usersService.findAll();
  }

  @Get('stats')
  async getStats() {
    return await this.usersService.getStats();
  }

  @Get(':id')
  @UsePipes(new ZodValidationPipe(UserParamsSchema))
  async findOne(@Param() params: UserParamsDto): Promise<UserResponseDto> {
    const user = await this.usersService.findOne(params.id);
    if (!user) {
      throw new NotFoundException(`User with ID ${params.id} not found`);
    }
    return user;
  }

  @Patch(':id')
  @UsePipes(new ZodValidationPipe(UpdateUserSchema))
  async update(
    @Param() params: UserParamsDto,
    @Body() updateUserDto: UpdateUserDto,
  ): Promise<UserResponseDto> {
    const user = await this.usersService.update(params.id, updateUserDto);
    if (!user) {
      throw new NotFoundException(`User with ID ${params.id} not found`);
    }
    return user;
  }

  @Delete(':id')
  @UsePipes(new ZodValidationPipe(UserParamsSchema))
  async remove(@Param() params: UserParamsDto): Promise<UserResponseDto> {
    const user = await this.usersService.remove(params.id);
    if (!user) {
      throw new NotFoundException(`User with ID ${params.id} not found`);
    }
    return user;
  }
}
