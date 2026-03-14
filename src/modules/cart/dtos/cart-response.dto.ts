import { Expose, Type } from "class-transformer";

class CartItemResponseDto {
    @Expose()
    id: string;

    @Expose()
    item_id: string;

    @Expose()
    item_title: string
    @Expose()
    item_image: string

    @Expose()
    quantity: number;

    @Expose()
    createdAt: Date;

    @Expose()
    updatedAt: Date;
}

export class CartResponseDto {

    @Expose()
    id: string;

    @Expose()
    user_id: string;

    @Expose()
    @Type(() => CartItemResponseDto)
    items: CartItemResponseDto[];

    @Expose()
    createdAt: Date;

    @Expose()
    updatedAt: Date;
}
