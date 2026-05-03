import { IsEmail, IsString } from "class-validator"
import { PartialType } from "@nestjs/mapped-types"

export class SignupDto {
    @IsString()
    @IsEmail()
    email: string;
    @IsString()
    password: string;
    @IsString()
    name: string;
}

export class LoginDto extends PartialType(SignupDto) { }
