import { Expose } from "class-transformer";

export class RegisterResponseDto{

    
    @Expose()
    id :string
    @Expose()
    full_name: string
    @Expose()
    email: string
    @Expose()
    role: string
    @Expose()
    avatar: string
    @Expose()
    phone:string

}