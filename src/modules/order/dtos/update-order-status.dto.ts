import { IsEnum, IsNotEmpty } from "class-validator";
import { OrderStatus } from "generated/prisma/enums";

export class UpdateOrderStatusDto {

    @IsEnum(OrderStatus)
    @IsNotEmpty()
    order_status!: OrderStatus;
}
