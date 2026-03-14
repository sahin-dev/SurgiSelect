import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { AddCartItemDto } from "./dtos/add-cart-item.dto";

@Injectable()
export class CartService {

    constructor(private readonly prismaService: PrismaService) { }

    /**
     * Get user's cart or create a new one if it doesn't exist
     */
    async getOrCreateCart(userId: string) {
        let cart = await this.prismaService.cart.findFirst({
            where: { user_id: userId },
            include: { items: true },
        });

        if (!cart) {
            cart = await this.prismaService.cart.create({
                data: { user_id: userId },
                include: { items: true },
            });
        }

        return cart;
    }

    /**
     * Get the user's cart with items
     */
    async getCart(userId: string) {
        const cart = await this.getOrCreateCart(userId);
        return cart;
    }

    /**
     * Add item to cart. If the item already exists, increment quantity.
     */
    async addItem(userId: string, addCartItemDto: AddCartItemDto) {
        const cart = await this.getOrCreateCart(userId);

        // Check if item already exists in cart
        const existingItem = cart.items.find(
            (item) => item.item_id === addCartItemDto.item_id,
        );

        if (existingItem) {
            // Increment quantity
            await this.prismaService.cartItem.update({
                where: { id: existingItem.id },
                data: { quantity: existingItem.quantity + addCartItemDto.quantity },
            });
        } else {
            // Add new item
            await this.prismaService.cartItem.create({
                data: {
                    cart_id: cart.id,
                    item_id: addCartItemDto.item_id,
                    item_image: addCartItemDto.item_image,
                    item_title: addCartItemDto.item_title,
                    quantity: addCartItemDto.quantity,
                },
            });
        }

        // Return updated cart
        return await this.prismaService.cart.findUnique({
            where: { id: cart.id },
            include: { items: true },
        });
    }

    /**
     * Update a cart item's quantity
     */
    async updateItemQuantity(userId: string, cartItemId: string, quantity: number) {
        const cart = await this.getOrCreateCart(userId);

        const cartItem = cart.items.find((item) => item.id === cartItemId);

        if (!cartItem) {
            throw new NotFoundException("Cart item not found");
        }

        await this.prismaService.cartItem.update({
            where: { id: cartItemId },
            data: { quantity },
        });

        return await this.prismaService.cart.findUnique({
            where: { id: cart.id },
            include: { items: true },
        });
    }

    /**
     * Remove an item from the cart
     */
    async removeItem(userId: string, cartItemId: string) {
        const cart = await this.getOrCreateCart(userId);

        const cartItem = cart.items.find((item) => item.id === cartItemId);

        if (!cartItem) {
            throw new NotFoundException("Cart item not found");
        }

        await this.prismaService.cartItem.delete({
            where: { id: cartItemId },
        });

        return await this.prismaService.cart.findUnique({
            where: { id: cart.id },
            include: { items: true },
        });
    }

    /**
     * Clear all items from the cart
     */
    async clearCart(userId: string) {
        const cart = await this.getOrCreateCart(userId);

        await this.prismaService.cartItem.deleteMany({
            where: { cart_id: cart.id },
        });

        return await this.prismaService.cart.findUnique({
            where: { id: cart.id },
            include: { items: true },
        });
    }
}
