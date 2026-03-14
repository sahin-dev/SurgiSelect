import { Module } from "@nestjs/common";
import { NodeController } from "./node.controller";
import { NodeService } from "./node.service";
import { PrismaService } from "../prisma/prisma.service";
import { BookmarkModule } from "../bookmark/bookmark.module";

@Module({
    imports: [BookmarkModule],
    controllers: [NodeController],
    providers: [NodeService, PrismaService],
    exports: [NodeService],
})
export class NodeModule { }
