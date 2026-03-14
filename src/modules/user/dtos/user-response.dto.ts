import { Expose, Transform } from "class-transformer";
import { UserRole } from "generated/prisma/enums";

export class UserResponseDto {

    @Expose()
    id: string

    @Expose()
    @Transform(obj => {

        if (obj.value) {
            let value = obj.value as string
            value = value.replaceAll("\\", "\/")
            return `${value}`
        }
    })

    avatar: string

    @Expose()
    full_name: string

    @Expose()
    email: string

    @Expose()
    phone: string

    @Expose()
    role: string

}