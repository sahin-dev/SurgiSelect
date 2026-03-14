import { BadRequestException, Body, ConflictException, Inject, Injectable, Logger, NotFoundException } from "@nestjs/common";
import { SigninDto } from "./dtos/signin.dto";
import { RegisterUserDto } from "./dtos/register-user.dto";
import { UserService } from "../user/user.service";
import { EncoderProvider } from "src/common/providres/encoder.provider";
import { PrismaService } from "../prisma/prisma.service";
import { JwtService } from "@nestjs/jwt";
import { User, UserRole } from "generated/prisma/client";
import { AdminSigninDto } from "./dtos/admin-signin.dto";
import { SMTPProvider } from "src/common/providres/smtp.provider";
import type { ConfigType } from "@nestjs/config";
import jwtConfig from "src/config/jwt.config";
import { TokenPayload } from "./types/TokenPayload.type";
import emailVerificationTemplate from "src/common/templates/emailVerification.template";
import { EMAIL_VERIFICATION_DURING_REGISTRATION } from "src/common/constants/system.constant";

@Injectable()
export class AuthService {
    private readonly logger = new Logger(AuthService.name);

    constructor(
        private readonly userService: UserService,
        private readonly encoder: EncoderProvider,
        private readonly prismaService: PrismaService,
        private readonly jwtService: JwtService,
        private readonly mailProvider:SMTPProvider,
        @Inject(jwtConfig.KEY)
        private readonly jwtConfigOptions: ConfigType<typeof jwtConfig>
    ) { }

    /**
     * Sign in with licence_id or nick_name
     * @param signInDto 
     * @returns 
     */
    async signin(signInDto: SigninDto) {

        const user = await this.userService.findUserByEmail(signInDto.email);

        if (!user) {
            throw new NotFoundException("No account found with this identifier!");
        }

        if (!(await this.comparePassword(signInDto.password, user.password))) {
            throw new BadRequestException("Invalid credentials!");
        }

        const token = await this.signJwtToken(user);


        return { ...user, token };
    }


    /**
     * Generate JWT token
     * @param user 
     * @returns 
     */
    private async signJwtToken(user: User) {
        const payload: TokenPayload = {
            id: user.id,
            role: user.role,
            email:user.email
        };

        return await this.jwtService.signAsync(payload, {
            expiresIn: (this.jwtConfigOptions.expires_in as any) || "90d",
            secret: this.jwtConfigOptions.jwt_secret
        });
    }

    /**
     * Register new user
     * @param registerUserDto 
     * @returns 
     */
    async registerUser(@Body() {confirmPassword, ...registerUserDto}: RegisterUserDto) {

        
        const existingEmail= await this.prismaService.user.findUnique({
            where: { email: registerUserDto.email}
        });

        if(existingEmail){
            throw new ConflictException('This email is already associated with an email. Kindly try another email.')
        }

        if (registerUserDto.password !== confirmPassword) {
            throw new BadRequestException("Password and confirm password do not match");
        }

        const user = await this.userService.addUser(registerUserDto);

        if(EMAIL_VERIFICATION_DURING_REGISTRATION){
            this.sendEmailVerificationCode(user.full_name, user.email)

            return {message:"Veirficaition code sent to your email.Kindly check your inbox"}
        }

         //Send verification code to user email
        // this.sendEmailVerificationCode(user.fullName, user.email)

        return user
    }

    /**
     * Compare password with hash
     * @param password 
     * @param hash 
     * @returns 
     */
    private async comparePassword(password: string, hash: string): Promise<boolean> {
        const res = await this.encoder.compare(password, hash);
        return res;
    }

    /**
     * Get authenticated user details
     * @param userId 
     * @returns 
     */
    async getAuthenticatedUser(userId: string) {
        const userDetails = await this.userService.findUserById(userId);
        return userDetails;
    }

    
    /**
     * 
     * @param name 
     * @param email 
     */

    private async sendEmailVerificationCode(name:string, email:string){

        const code = this.generateEmailVerificationCode()
        const expirationTime = new Date(Date.now() + 10 * 60 * 1000)

        const user = await this.userService.findUserByEmail(email)

        await this.prismaService.user.update({where:{id:user.id},data:{otp:code, opt_expired_at:expirationTime}})

        const emailTemplate = emailVerificationTemplate({name,verificationCode:code, verificationCodeExpire:10})

        this.mailProvider.sendMail(email, "Email Verification code", emailTemplate)
    }

    /**
     * 
     * @returns 
     */

    private generateEmailVerificationCode(){

        return Math.round(100000 + Math.random() * 900000)
    }

    /**
     * 
     * @param email 
     * @param password 
     * @returns 
     */

    async deleteAccount(email:string, password:string){

        const user  = await this.userService.findUserByEmail(email)

        if(!user){
            throw new NotFoundException("user not found")
        }

        if(!this.comparePassword(password, user.password)){
            throw new BadRequestException("passowrd does not matched")
        }
        const deletedUser = await this.userService.deleteUserById(user.id)

        return deletedUser
    }
}