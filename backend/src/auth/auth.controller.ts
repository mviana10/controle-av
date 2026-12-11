import { Body, Controller, Post } from '@nestjs/common';
import { IsString, MinLength } from 'class-validator';
import { Public } from './auth.decorator';
import { AuthService } from './auth.service';

class LoginDto {
  @IsString()
  @MinLength(2)
  login: string;

  @IsString()
  @MinLength(6)
  senha: string;
}

@Controller('auth')
export class AuthController {
  constructor(private readonly service: AuthService) {}

  @Public()
  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.service.login(dto.login, dto.senha);
  }
}
