import { Post, Controller, Body } from '@nestjs/common';
import { AuthService } from './auth.service';
import { SignupDto, LoginDto } from './dto/user.dto';

@Controller('auth')
export class AuthController {
    constructor(private authServise: AuthService) { }

    @Post('signup')
    register(@Body() user: SignupDto) {
        return this.authServise.signup(user)
    }

    @Post('signin')
    login(@Body() user: LoginDto) {
        return this.authServise.signin(user);
    }
}


