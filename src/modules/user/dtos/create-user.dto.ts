import { Transform } from "class-transformer"
import { IsBoolean, IsEmail, isNotEmpty, IsNotEmpty, IsString, MinLength } from "class-validator"

export class CreateUserDto {

    @IsNotEmpty()
    @IsString()
    @Transform(({ value }) => value.trim())
    readonly full_name: string

    @IsNotEmpty()
    @IsString()
    @Transform(({ value }) => value.trim())
    readonly email: string

    @IsString()
    @IsNotEmpty()
    @MinLength(6)
    readonly password: string

    @IsString()
    @IsNotEmpty()
    @MinLength(6)
    readonly phone: string




}