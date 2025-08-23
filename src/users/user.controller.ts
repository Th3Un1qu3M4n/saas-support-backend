import { Controller, Get, Post, Body } from '@nestjs/common';
import { UserService } from './user.service';
import { User } from './user.schema';
import { CurrentUser } from 'src/decorators/currentUser.decorator';

@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post()
  async create(@Body() createUserDto: { name: string; email: string }): Promise<User> {
    return this.userService.create(createUserDto.name, createUserDto.email);
  }

  @Get()
  async findAll(): Promise<User[]> {
    return this.userService.findAll();
  }
  
  @Get('me')
  async getProfile(@CurrentUser() user: User) {
    return user;
  }
}
