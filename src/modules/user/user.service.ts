import { BadRequestException, forwardRef, Inject, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreateUserDto } from "./dtos/create-user.dto";
import { EncoderProvider } from "src/common/providres/encoder.provider";
import { UpdateUserDto } from "./dtos/update-user.dto";
import { User, UserRole } from "generated/prisma/client";
import { ChangePasswordDto } from "./dtos/change-password.dto";
import { SMTPProvider } from "src/common/providres/smtp.provider";
import * as fs from "fs";
import { PaginationDto } from "src/common/dtos/pagination.dto";
import { UserWhereUniqueInput } from "generated/prisma/models";

@Injectable()
export class UserService {

    constructor(
        private readonly prismaService: PrismaService,
        private readonly encoder: EncoderProvider,
        private readonly smtpProvider: SMTPProvider,
    ) { }

    /**
     * Create a new user
     * @param createUserDto 
     * @returns 
     */
    async addUser(createUserDto: CreateUserDto) {
        const hashedPassword = await this.encoder.hashPassword(createUserDto.password, 10);
        const user = await this.prismaService.user.create({
            data: {
                ...createUserDto,
                password: hashedPassword,
   
            }
        });

        return user;
    }

    async getAllUsers(page: number, limit: number) {
        const skip = (page - 1) * limit
        const totalUsers = await this.prismaService.user.count({ where: { role: UserRole.USER } });
        const users = await this.prismaService.user.findMany({
            where: { role: UserRole.USER }, skip, take: limit, omit: { password: true, otp: true, opt_expired_at: true, otp_verification_token: true }, orderBy: { createdAt: "desc" } });
        return { users, totalUsers };
    }

    /**
     * Find user by ID
     * @param userId 
     * @returns 
     */
    async findUserById(userId: string) {
        const user = await this.prismaService.user.findUnique({ where: { id: userId } });
        if(!user){
            throw new NotFoundException('User does not exist!')
        }
        return user;
    }

    async  findUserByEmail(email:string){
        const user = await this.prismaService.user.findUnique({where:{email}})

        if (!user){
            throw new NotFoundException("User does not exist!")
        }
        return user
    }

    async findAdminByEmail(email: string) {
        const user = await this.prismaService.user.findFirst({
            where: {
                email,
                role: UserRole.ADMIN
            }
        });

        return user;
    }

    /**
     * Search users by full_name  or email
     * @param query 
     * @returns 
     */
    async searchUsers(userId: string, query: string, page: number, limit: number) {

        const total = await this.prismaService.user.count({
            where: {
                
                full_name: { contains: query, mode: "insensitive" },
                email: { contains: query, mode: "insensitive" },
                // id: { not: userId },
                role: UserRole.USER
            },
        });

        const users = await this.prismaService.user.findMany({
            where: {
               full_name: { contains: query, mode: "insensitive" },
                email: { contains: query, mode: "insensitive" },
                // id: { not: userId },
                role: UserRole.USER

            },
            take: limit,
            skip: (page - 1) * limit,
            omit: { password: true, otp: true, opt_expired_at: true, otp_verification_token: true }
        });


        return { users:users, total };
    }

    /**
     * Update user profile
     * @param userId 
     * @param updateUserDto 
     * @param file 
     * @returns 
     */
    async updateUser(userId: string, updateUserDto: UpdateUserDto, file?: Express.Multer.File) {
        const user = await this.prismaService.user.findUnique({ where: { id: userId } });

        if (!user) {
            throw new NotFoundException("User not found");
        }

        if (file) {
            if (user.avatar) {
                this.deletePreviousAvatar(user.avatar);
            }
        }

        const updatedData: Partial<User> = {
            full_name: updateUserDto.full_name ?? user.full_name,
            phone: updateUserDto.phone ?? user.phone,
            avatar: (file && file.path) ?? user.avatar
        };

        const updatedUser = await this.prismaService.user.update({
            where: { id: user.id },
            data: updatedData
        });

        return updatedUser;
    }

    async deletePreviousAvatar(avatar: string) {

        try {
            if (avatar) {
                fs.unlinkSync(avatar);

                console.log("Old avatar deleted successfully")
            }
        } catch (error) {
            console.log(error);
        }
    }

    /**
     * Change password
     * @param userId 
     * @param changePasswordDto 
     * @returns 
     */
    async changePassword(userId: string, changePasswordDto: ChangePasswordDto) {
        const user = await this.prismaService.user.findUnique({ where: { id: userId } });

        if (!user) {
            throw new NotFoundException("User not found");
        }

        if (changePasswordDto.new_password !== changePasswordDto.confirm_password) {
            throw new BadRequestException("New password and confirm password do not match");
        }

        const passwordMatched = await this.encoder.compare(changePasswordDto.old_password, user.password);

        if (!passwordMatched) {
            throw new BadRequestException("Incorrect current password");
        }

        const samePasswordCheck = await this.encoder.compare(changePasswordDto.new_password, user.password);

        if (samePasswordCheck) {
            throw new BadRequestException("You recently used this password");
        }

        const hashedPassword = await this.encoder.hashPassword(changePasswordDto.new_password, 10);

        const updatedUser = await this.prismaService.user.update({
            where: { id: user.id },
            data: { password: hashedPassword }
        });

        return updatedUser;
    }

    async forgetPassword(email: string) {
        const user = await this.prismaService.user.findFirst({ where: { email } });

        if (!user) {
            throw new NotFoundException("User not found");
        }

        const otp = Math.floor(100000 + Math.random() * 900000);
        const otpExpires = new Date(Date.now() + 10 * 60 * 1000);

        await this.prismaService.user.update({
            where: { id: user.id },
            data: { otp, opt_expired_at: otpExpires }
        });

        this.smtpProvider.sendMail(
            email,
            "OTP for password reset",
            `Your OTP is: ${otp}`
        );

        return { message: "OTP sent successfully" };
    }


    async verifyOtp(email: string, otp: number) {
        const user = await this.prismaService.user.findFirst({ where: { email } });

        if (!user) {
            throw new NotFoundException("User not found");
        }

        if (user.otp && user.otp !== otp) {
            throw new BadRequestException("Invalid OTP");
        }

        if (user.opt_expired_at && user.opt_expired_at < new Date()) {
            throw new BadRequestException("OTP expired");
        }

        const otpVerificationToken = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);

        await this.prismaService.user.update({
            where: { id: user.id },
            data: { otp: null, opt_expired_at: null, otp_verification_token: otpVerificationToken }
        });

        return { message: "OTP verified successfully", otp_verification_token: otpVerificationToken };
    }

    async resetPassword(confirm_password: string, password: string, token: string) {
        const user = await this.prismaService.user.findFirst({ where: { otp_verification_token: token } });

        if (!user) {
            throw new NotFoundException("User not found");
        }


        if (user.otp_verification_token && user.otp_verification_token !== token) {
            throw new BadRequestException("Invalid token");
        }
        if (confirm_password !== password) {
            throw new BadRequestException("New password and confirm password do not match");
         }

        const hashedPassword = await this.encoder.hashPassword(password, 10);

        await this.prismaService.user.update({
            where: { id: user.id },
            data: { password: hashedPassword, otp_verification_token: null }
        });

        return { message: "Password reset successfully" };
    }

    /**
     * Send OTP to user email
     * @param email 
     * @returns 
     */
    async sendOtpToEmail(email: string) {
        const user = await this.prismaService.user.findFirst({ where: { email } });

        if (!user) {
            throw new NotFoundException("User not found");
        }

        const otp = Math.floor(100000 + Math.random() * 900000);
        const otpExpires = new Date(Date.now() + 10 * 60 * 1000);

        await this.prismaService.user.update({
            where: { id: user.id },
            data: { otp, opt_expired_at: otpExpires }
        });

        this.smtpProvider.sendMail(
            email,
            "OTP for password reset",
            `Your OTP is: ${otp}`
        );

        return { message: "OTP sent successfully" };
    }

    async blockUnblockAccountByAdmin(userId:string){
        const user = await this.prismaService.user.findUnique({where:{id:userId}})

        if(!user){
            throw new BadRequestException("User not found!")
        }

        const updatedUser = await this.prismaService.user.update({where:{id:user.id}, data:{is_blocked:!user.is_blocked}})

        return updatedUser
    }

    async deleteUserById(userId:string){
        const user = await this.prismaService.user.findUnique({where:{id:userId}})

        if(!user){
            throw new NotFoundException("User does not exist")
        }

        await this.prismaService.user.update({where:{id:user.id}, data:{is_deleted:true}})

        return user
    }
}




