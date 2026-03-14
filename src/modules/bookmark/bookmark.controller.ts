import { Body, Controller, Delete, Get, Param, Post, Query, Req } from "@nestjs/common";
import { BookmarkService } from "./bookmark.service";
import { AddBookmarkItemDto } from "./dtos/add-bookmark-item.dto";
import { TokenPayload } from "../auth/types/TokenPayload.type";
import { ResponseMessage } from "src/common/decorators/apiResponseMessage.decorator";
import { plainToInstance } from "class-transformer";
import { BookmarkResponseDto } from "./dtos/bookmark-response.dto";
import { PaginationDto } from "src/common/dtos/pagination.dto";

@Controller({
    path: "bookmarks",
})
export class BookmarkController {

    constructor(private readonly bookmarkService: BookmarkService) { }

    /**
     * Get the current user's bookmarks with pagination
     */
    @Get()
    @ResponseMessage("Bookmarks fetched successfully")
    async getBookmark(@Req() request: Request, @Query() paginationDto: PaginationDto) {
        const tokenPayload = request['payload'] as TokenPayload;
        const bookmark = await this.bookmarkService.getBookmark(tokenPayload.id, paginationDto.page, paginationDto.limit);

        return plainToInstance(BookmarkResponseDto, bookmark, {
            excludeExtraneousValues: true,
        });
    }

    /**
     * Add a product node to bookmarks
     */
    @Post("items")
    @ResponseMessage("Item bookmarked successfully")
    async addItem(@Req() request: Request, @Body() addBookmarkItemDto: AddBookmarkItemDto) {
        const tokenPayload = request['payload'] as TokenPayload;
        const bookmark = await this.bookmarkService.addItem(tokenPayload.id, addBookmarkItemDto.item_id);

        return plainToInstance(BookmarkResponseDto, bookmark, {
            excludeExtraneousValues: true,
        });
    }

    /**
     * Remove an item from bookmarks
     */
    @Delete("items/:itemId")
    @ResponseMessage("Bookmark item removed successfully")
    async removeItem(@Req() request: Request, @Param("itemId") itemId: string) {
        const tokenPayload = request['payload'] as TokenPayload;
        const bookmark = await this.bookmarkService.removeItem(tokenPayload.id, itemId);

        return plainToInstance(BookmarkResponseDto, bookmark, {
            excludeExtraneousValues: true,
        });
    }
}
