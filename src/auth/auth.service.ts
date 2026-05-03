import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service"
import { SignupDto, LoginDto } from "./dto/user.dto"
import { UnauthorizedException } from "@nestjs/common";
import * as bcrypt from "bcrypt"
import { JwtService } from "@nestjs/jwt";
@Injectable()
export class AuthService {
    constructor(private prisma: PrismaService,
        private jwtService: JwtService
    ) { }

    async signup(user: SignupDto) {
        const checkuser = await this.prisma.user.findUnique({
            where: {
                email: user.email
            }
        })
        if (checkuser) {
            throw new UnauthorizedException()
        }
        const hash = await bcrypt.hash(user.password, 10)
        const newuser = await this.prisma.user.create({
            data: {
                email: user.email,
                password: hash,
                name: user.name
            }
        })
        const payload = {
            sub: newuser.id,
            email: newuser.email,
            name: newuser.name
        }

        const token = await this.jwtService.signAsync(payload)
        const { password, ...userWithoutPassword } = newuser
        return { token, user: userWithoutPassword }
    }

    async signin(user: LoginDto) {
        const checkUser = await this.prisma.user.findUnique({
            where: {
                email: user.email
            }
        })

        if (!checkUser) {
            throw new UnauthorizedException("User not found")
        }

        const passwordMatch = await bcrypt.compare(user.password, checkUser.password)

        if (!passwordMatch) {
            throw new UnauthorizedException("Incorrect password")
        }

        const payload = {
            sub: checkUser.id,
            email: checkUser.email,
        }

        const token = await this.jwtService.signAsync(payload)
        return token
    }


}