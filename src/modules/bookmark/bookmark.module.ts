import { Module } from "@nestjs/common";
import { BookmarkController } from "./bookmark.controller";
import { BookmarkService } from "./bookmark.service";
import { PrismaService } from "../prisma/prisma.service";

@Module({
    imports: [],
    controllers: [BookmarkController],
    providers: [BookmarkService, PrismaService],
    exports: [BookmarkService],
})
export class BookmarkModule { }
