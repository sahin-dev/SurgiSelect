import { Body, Controller, Get, Param, Patch, Post, Query, Req } from "@nestjs/common";
import { OrderService } from "./order.service";
import { CreateOrderDto } from "./dtos/create-order.dto";
import { UpdateOrderStatusDto } from "./dtos/update-order-status.dto";
import { UpdatePaymentStatusDto } from "./dtos/update-payment-status.dto";
import { TokenPayload } from "../auth/types/TokenPayload.type";
import { Roles } from "src/common/decorators/role.decorator";
import { UserRole } from "generated/prisma/enums";
import { ResponseMessage } from "src/common/decorators/apiResponseMessage.decorator";
import { plainToInstance } from "class-transformer";
import { OrderResponseDto } from "./dtos/order-response.dto";
import { PaginationDto } from "src/common/dtos/pagination.dto";

@Controller({
    path: "orders",
})
export class OrderController {

    constructor(private readonly orderService: OrderService) { }

    /**
     * Create a new order (authenticated user)
     */
    @Post()
    @ResponseMessage("Order created successfully")
    async createOrder(@Req() request: Request, @Body() createOrderDto: CreateOrderDto) {
        const tokenPayload = request['payload'] as TokenPayload;
        const order = await this.orderService.createOrder(tokenPayload.id, createOrderDto);

        return plainToInstance(OrderResponseDto, order, {
            excludeExtraneousValues: true,
        });
    }

    /**
     * Admin: Get all orders (paginated)
     */
    @Get("all")
    @Roles(UserRole.ADMIN)
    @ResponseMessage("All orders fetched successfully")
    async getAllOrders(@Query() paginationDto: PaginationDto) {
        const result = await this.orderService.getAllOrders(paginationDto.page, paginationDto.limit);
        return result;
    }

    /**
     * Get a single order by ID
     */
    @Get(":id")
    @ResponseMessage("Order fetched successfully")
    async getOrderById(@Param("id") id: string) {
        const order = await this.orderService.getOrderById(id);

        return plainToInstance(OrderResponseDto, order, {
            excludeExtraneousValues: true,
        });
    }

    /**
     * Get current user's orders (paginated)
     */
    @Get()
    @ResponseMessage("Orders fetched successfully")
    async getUserOrders(@Req() request: Request, @Query() paginationDto: PaginationDto) {
        const tokenPayload = request['payload'] as TokenPayload;
        const result = await this.orderService.getUserOrders(
            tokenPayload.id,
            paginationDto.page,
            paginationDto.limit,
        );

        return result;
    }

    /**
     * Admin: Update order status
     */
    @Patch(":id/status")
    @Roles(UserRole.ADMIN)
    @ResponseMessage("Order status updated successfully")
    async updateOrderStatus(
        @Param("id") id: string,
        @Body() updateOrderStatusDto: UpdateOrderStatusDto,
    ) {
        const order = await this.orderService.updateOrderStatus(id, updateOrderStatusDto.order_status);

        return plainToInstance(OrderResponseDto, order, {
            excludeExtraneousValues: true,
        });
    }

    /**
     * Admin: Update payment status
     */
    @Patch(":id/payment-status")
    @Roles(UserRole.ADMIN)
    @ResponseMessage("Payment status updated successfully")
    async updatePaymentStatus(
        @Param("id") id: string,
        @Body() updatePaymentStatusDto: UpdatePaymentStatusDto,
    ) {
        const order = await this.orderService.updatePaymentStatus(id, updatePaymentStatusDto.payment_status);

        return plainToInstance(OrderResponseDto, order, {
            excludeExtraneousValues: true,
        });
    }

    /**
     * User: Cancel own pending order
     */
    @Patch(":id/cancel")
    @ResponseMessage("Order cancelled successfully")
    async cancelOrder(@Req() request: Request, @Param("id") id: string) {
        const tokenPayload = request['payload'] as TokenPayload;
        const order = await this.orderService.cancelOrder(id, tokenPayload.id);

        return plainToInstance(OrderResponseDto, order, {
            excludeExtraneousValues: true,
        });
    }
}
