import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreateOrderDto } from "./dtos/create-order.dto";
import { OrderStatus, PaymentMethod, PaymentStatus } from "generated/prisma/enums";

@Injectable()
export class OrderService {

    constructor(private readonly prismaService: PrismaService) { }

    /**
     * Create an order with items, calculating sub_total and total_amount
     */
    async createOrder(userId: string, createOrderDto: CreateOrderDto) {
        // // Calculate sub_total from items
        // const itemsWithTotal = createOrderDto.items.map((item) => ({
        //     ...item,
        //     total_item_price: item.product_price * item.quantity,
        // }));

        // const subTotal = itemsWithTotal.reduce(
        //     (sum, item) => sum + item.total_item_price,
        //     0,
        // );

        // Calculate discount
        // const discountPercentage = createOrderDto.discount_percentage ?? 0;
        // const discountAmount = (subTotal * discountPercentage) / 100;
        // const totalAmount = subTotal - discountAmount;

        const order = await this.prismaService.$transaction(async (prisma) => {

            const order = await prisma.order.create({
                data: {
                    user_id: userId,
                    payment_method: PaymentMethod.cod,
                    billing_address: createOrderDto.shipping_address,
                    shipping_address: createOrderDto.shipping_address,
                    notes: createOrderDto.notes,
                    delivery_date: new Date(createOrderDto.delivery_date),
                    items: {
                        create: createOrderDto.items.map((item) => ({
                            product_id: item.product_id,
                            product_title: item.product_title,
                            product_image: item.product_image,
                            quantity: item.quantity,

                        })),
                    },
                },
                include: { items: true },
            });

            for (const item of createOrderDto.items) {

                const cartItem = await prisma.cartItem.findFirst({
                    where: { item_id: item.product_id },
                })
                if (cartItem) {
                    await prisma.cartItem.delete({
                        where: { id: cartItem.id },
                    });
                }
            }

            return order;
        })
    }

    /**
     * Get a single order by ID with its items
     */
    async getOrderById(orderId: string) {
        const order = await this.prismaService.order.findUnique({
            where: { id: orderId },
            include: { items: true },
        });

        if (!order) {
            throw new NotFoundException("Order not found");
        }

        return order;
    }

    /**
     * Get all orders for a specific user (paginated)
     */
    async getUserOrders(userId: string, page: number, limit: number) {
        const skip = (page - 1) * limit;

        const totalOrders = await this.prismaService.order.count({
            where: { user_id: userId },
        });

        const orders = await this.prismaService.order.findMany({
            where: { user_id: userId },
            include: { items: true },
            skip,
            take: limit,
            orderBy: { createdAt: "desc" },
        });

        return { orders, totalOrders };
    }

    /**
     * Admin: Get all orders (paginated)
     */
    async getAllOrders(page: number, limit: number) {
        const skip = (page - 1) * limit;

        const totalOrders = await this.prismaService.order.count();

        const orders = await this.prismaService.order.findMany({
            include: {
                items: true,
                user:{ select: { id: true, avatar:true, full_name:true, email:true, phone:true} },
            },
            skip,
            take: limit,
            orderBy: { createdAt: "desc" },
        });

        console.log("Total orders:=============================", orders);

        return { orders, totalOrders };
    }

    /**
     * Admin: Update order status
     */
    async updateOrderStatus(orderId: string, orderStatus: OrderStatus) {
        const order = await this.prismaService.order.findUnique({
            where: { id: orderId },
        });

        if (!order) {
            throw new NotFoundException("Order not found");
        }

        const updatedOrder = await this.prismaService.order.update({
            where: { id: orderId },
            data: { order_status: orderStatus },
            include: { items: true },
        });

        return updatedOrder;
    }

    /**
     * Admin: Update payment status
     */
    async updatePaymentStatus(orderId: string, paymentStatus: PaymentStatus) {
        const order = await this.prismaService.order.findUnique({
            where: { id: orderId },
        });

        if (!order) {
            throw new NotFoundException("Order not found");
        }

        const updatedOrder = await this.prismaService.order.update({
            where: { id: orderId },
            data: { payment_status: paymentStatus },
            include: { items: true },
        });

        return updatedOrder;
    }

    /**
     * User: Cancel their own pending order
     */
    async cancelOrder(orderId: string, userId: string) {
        const order = await this.prismaService.order.findUnique({
            where: { id: orderId },
        });

        if (!order) {
            throw new NotFoundException("Order not found");
        }

        if (order.user_id !== userId) {
            throw new ForbiddenException("You can only cancel your own orders");
        }

        if (order.order_status !== OrderStatus.pending) {
            throw new BadRequestException("Only pending orders can be cancelled");
        }

        const cancelledOrder = await this.prismaService.order.update({
            where: { id: orderId },
            data: {
                order_status: OrderStatus.cancelled,
                payment_status: PaymentStatus.cancelled,
            },
            include: { items: true },
        });

        return cancelledOrder;
    }
}
