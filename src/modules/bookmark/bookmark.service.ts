import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { NodeType } from "generated/prisma/enums";

@Injectable()
export class BookmarkService {

    constructor(private readonly prismaService: PrismaService) { }

    /**
     * Get user's bookmark or create a new one if it doesn't exist
     */
    async getOrCreateBookmark(userId: string) {
        let bookmark = await this.prismaService.bookMark.findFirst({
            where: { user_id: userId },
            include: { items: { include: { item: {include:{product_info:true}} } } },
        });

        console.log("Bookmark for user", userId, ":", bookmark);

        if (!bookmark) {
            bookmark = await this.prismaService.bookMark.create({
                data: { user_id: userId },
                include: { items: { include: { item: {include:{product_info:true}} } } },
            });
        }

        return bookmark;
    }

    /**
     * Get the user's bookmark with items and node details (paginated)
     */
    async getBookmark(userId: string, page: number = 1, limit: number = 10) {
        const bookmark = await this.getOrCreateBookmark(userId);
        
        // Calculate pagination parameters
        const skip = (page - 1) * limit;
        
        // Get total count of items
        const totalItems = await this.prismaService.bookMarkItem.count({
            where: { bookmark_id: bookmark.id },
        });

        // Get paginated items
        const items = await this.prismaService.bookMarkItem.findMany({
            where: { bookmark_id: bookmark.id },
            include: { item: { include: { product_info: true } } },
            skip,
            take: limit,
            orderBy: { createdAt: "desc" },
        });

        return {
            id: bookmark.id,
            user_id: bookmark.user_id,
            items,
            totalItems,
            currentPage: page,
            totalPages: Math.ceil(totalItems / limit),
            limit,
        };
    }

    /**
     * Add a product node to the bookmark. Only PRODUCT type nodes can be bookmarked.
     */
    async addItem(userId: string, itemId: string) {
        // Verify the node exists and is a PRODUCT type
        const node = await this.prismaService.node.findUnique({
            where: { id: itemId },
        });

        if (!node) {
            throw new NotFoundException("Node not found");
        }

        if (node.type !== NodeType.PRODUCT) {
            throw new BadRequestException("Only PRODUCT type nodes can be bookmarked");
        }

        const bookmark = await this.getOrCreateBookmark(userId);

        // Check if item already exists in bookmark
        const existingItem = bookmark.items.find(
            (item) => item.item_id === itemId,
        );

        if (existingItem) {
            throw new BadRequestException("Item is already bookmarked");
        }

        // Add new bookmark item
        await this.prismaService.bookMarkItem.create({
            data: {
                bookmark_id: bookmark.id,
                item_id: itemId,
            },
        });

        // Return updated bookmark
        return await this.prismaService.bookMark.findUnique({
            where: { id: bookmark.id },
            include: { items: { include: { item: true } } },
        });
    }

    /**
     * Remove an item from the bookmark
     */
    async removeItem(userId: string, bookmarkItemId: string) {
        const bookmark = await this.getOrCreateBookmark(userId);

        const bookmarkItem = bookmark.items.find((item) => item.item_id === bookmarkItemId);

        if (!bookmarkItem) {
            throw new NotFoundException("Bookmark item not found");
        }

        await this.prismaService.bookMarkItem.delete({
            where: { id: bookmarkItem.id },
        });

        return await this.prismaService.bookMark.findUnique({
            where: { id: bookmark.id },
            include: { items: { include: { item: true } } },
        });
    }

    /**
     * Check if a specific node is bookmarked by the user
     */
    async isItemBookmarked(userId: string, itemId: string): Promise<boolean> {
        const bookmark = await this.prismaService.bookMark.findFirst({
            where: { user_id: userId },
            include: {
                items: {
                    where: { item_id: itemId },
                },
            },
        });

        return (bookmark?.items?.length ?? 0) > 0;
    }
}
