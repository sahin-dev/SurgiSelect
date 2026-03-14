import { Body, Controller, Delete, Get, Param, Patch, Post, Req } from "@nestjs/common";
import { CartService } from "./cart.service";
import { AddCartItemDto } from "./dtos/add-cart-item.dto";
import { UpdateCartItemDto } from "./dtos/update-cart-item.dto";
import { TokenPayload } from "../auth/types/TokenPayload.type";
import { ResponseMessage } from "src/common/decorators/apiResponseMessage.decorator";
import { plainToInstance } from "class-transformer";
import { CartResponseDto } from "./dtos/cart-response.dto";
import { Throttle } from "@nestjs/throttler";

@Controller({
    path: "cart",
})
export class CartController {

    constructor(private readonly cartService: CartService) { }

    /**
     * Get the current user's cart
     */
    @Get()
    @ResponseMessage("Cart fetched successfully")
    async getCart(@Req() request: Request) {
        const tokenPayload = request['payload'] as TokenPayload;
        const cart = await this.cartService.getCart(tokenPayload.id);

        return plainToInstance(CartResponseDto, cart, {
            excludeExtraneousValues: true,
        });
    }

    /**
     * Add an item to the cart
     */
    @Post("items")
    @ResponseMessage("Item added to cart successfully")
    async addItem(@Req() request: Request, @Body() addCartItemDto: AddCartItemDto) {
        const tokenPayload = request['payload'] as TokenPayload;
        const cart = await this.cartService.addItem(tokenPayload.id, addCartItemDto);

        return plainToInstance(CartResponseDto, cart, {
            excludeExtraneousValues: true,
        });
    }

    /**
     * Update a cart item's quantity
     */
    @Patch("items/:itemId")
    @ResponseMessage("Cart item updated successfully")
    async updateItemQuantity(
        @Req() request: Request,
        @Param("itemId") itemId: string,
        @Body() updateCartItemDto: UpdateCartItemDto,
    ) {
        const tokenPayload = request['payload'] as TokenPayload;
        const cart = await this.cartService.updateItemQuantity(
            tokenPayload.id,
            itemId,
            updateCartItemDto.quantity,
        );

        return plainToInstance(CartResponseDto, cart, {
            excludeExtraneousValues: true,
        });
    }

    /**
     * Remove an item from the cart
     */
    @Delete("items/:itemId")
    @ResponseMessage("Cart item removed successfully")
    async removeItem(@Req() request: Request, @Param("itemId") itemId: string) {
        const tokenPayload = request['payload'] as TokenPayload;
        const cart = await this.cartService.removeItem(tokenPayload.id, itemId);

        return plainToInstance(CartResponseDto, cart, {
            excludeExtraneousValues: true,
        });
    }

    /**
     * Clear all items from the cart
     */
    @Delete("clear")
    @ResponseMessage("Cart cleared successfully")
    async clearCart(@Req() request: Request) {
        const tokenPayload = request['payload'] as TokenPayload;
        const cart = await this.cartService.clearCart(tokenPayload.id);

        return plainToInstance(CartResponseDto, cart, {
            excludeExtraneousValues: true,
        });
    }
}
