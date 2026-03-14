import { Module } from "@nestjs/common";
import { UserController } from "./user.controller";
import { PrismaService } from "../prisma/prisma.service";
import { UserService } from "./user.service";
import { EncoderProvider } from "src/common/providres/encoder.provider";
import { SMTPProvider } from "src/common/providres/smtp.provider";

@Module({
    imports: [],
    controllers: [UserController],
    providers: [PrismaService, UserService, EncoderProvider, SMTPProvider],
    exports: [UserService, EncoderProvider]
})

export class UserModule {

}