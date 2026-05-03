import { Module } from "@nestjs/common";
import { AuthService } from "./auth.service";
import { AuthController } from "./auth.controller";
import { JwtModule } from "@nestjs/jwt";
@Module({
    providers: [AuthService],
    exports: [AuthService],
    controllers: [AuthController],
    imports: [JwtModule.register({
        secret: process.env.JWT_SECRET,
        signOptions: { expiresIn: '24h' },
        global: true,
    })],
})
export class AuthModule { }