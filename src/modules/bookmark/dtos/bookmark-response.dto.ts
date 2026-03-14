import { Expose, Type } from "class-transformer";
import { ProductInfoResponseDto } from "src/modules/node/dtos/node-response.dto";

class BookmarkItemNodeDto {
    @Expose()
    id: string;

    @Expose()
    title: string;

    @Expose()
    type: string;

    @Expose()
    @Type(() => ProductInfoResponseDto)
    product_info: ProductInfoResponseDto;
}

class BookmarkItemResponseDto {
    @Expose()
    id: string;

    @Expose()
    item_id: string;

    @Expose()
    @Type(() => BookmarkItemNodeDto)
    item: BookmarkItemNodeDto;

    @Expose()
    createdAt: Date;

    @Expose()
    updatedAt: Date;
}

export class BookmarkResponseDto {

    @Expose()
    id: string;

    @Expose()
    user_id: string;

    @Expose()
    @Type(() => BookmarkItemResponseDto)
    items: BookmarkItemResponseDto[];

    @Expose({name:"totalItems"})
    total_items: number;

    @Expose()
    createdAt: Date;

    @Expose()
    updatedAt: Date;
}
