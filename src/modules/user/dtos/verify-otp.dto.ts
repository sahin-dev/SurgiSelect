import { Transform } from "class-transformer";
import { IsEmail, IsNotEmpty, IsNumber, IsString } from "class-validator";

export class VerifyOtpDto {
    @IsNumber()
    @IsNotEmpty()
    otp: number

    @IsNotEmpty()
    @IsEmail()
    email: string


}