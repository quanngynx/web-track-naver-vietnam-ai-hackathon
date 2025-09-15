import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { UserDocument } from '../../common/schemas/user.schema';
import { Model } from 'mongoose';
import { CreateUserDto, UpdateUserDto, UserResponseDto } from './dto';

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(@InjectModel('User') private userModel: Model<UserDocument>) {}

  async create(createUserDto: CreateUserDto): Promise<UserResponseDto> {
    this.logger.log('Creating new user...');
    const createdUser = new this.userModel(createUserDto);
    const savedUser = await createdUser.save();
    return this.mapToResponseDto(savedUser);
  }

  async findAll(): Promise<UserResponseDto[]> {
    this.logger.log('Finding all users...');
    const users = await this.userModel.find().exec();
    return users.map((user) => this.mapToResponseDto(user));
  }

  async findOne(id: string): Promise<UserResponseDto | null> {
    this.logger.log(`Finding user with id: ${id}`);
    const user = await this.userModel.findById(id).exec();
    return user ? this.mapToResponseDto(user) : null;
  }

  async findByEmail(email: string): Promise<UserResponseDto | null> {
    this.logger.log(`Finding user with email: ${email}`);
    const user = await this.userModel.findOne({ email }).exec();
    return user ? this.mapToResponseDto(user) : null;
  }

  async update(
    id: string,
    updateUserDto: UpdateUserDto,
  ): Promise<UserResponseDto | null> {
    this.logger.log(`Updating user with id: ${id}`);
    const updatedUser = await this.userModel
      .findByIdAndUpdate(id, updateUserDto, { new: true })
      .exec();
    return updatedUser ? this.mapToResponseDto(updatedUser) : null;
  }

  async remove(id: string): Promise<UserResponseDto | null> {
    this.logger.log(`Removing user with id: ${id}`);
    const deletedUser = await this.userModel.findByIdAndDelete(id).exec();
    return deletedUser ? this.mapToResponseDto(deletedUser) : null;
  }

  async getStats(): Promise<{
    total: number;
    active: number;
    inactive: number;
  }> {
    this.logger.log('Getting user statistics...');
    const [total, active, inactive] = await Promise.all([
      this.userModel.countDocuments(),
      this.userModel.countDocuments({ isActive: true }),
      this.userModel.countDocuments({ isActive: false }),
    ]);

    return { total, active, inactive };
  }

  private mapToResponseDto(user: UserDocument): UserResponseDto {
    return {
      _id: user._id,
      email: user.email,
      name: user.name,
      isActive: true,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
