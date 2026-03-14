import { Expose, Type } from "class-transformer";

class OrderItemResponseDto {
    @Expose()
    id: string;

    @Expose()
    product_id: string;

    @Expose()
    product_title: string;

    @Expose()
    product_price: number;

    @Expose()
    product_image: string;

    @Expose()
    quantity: number;

    @Expose()
    total_item_price: number;
}

export class OrderResponseDto {

    @Expose()
    id: string;

    @Expose()
    user_id: string;

    @Expose()
    order_status: string;

    @Expose()
    payment_method: string;

    @Expose()
    payment_status: string;

    @Expose()
    @Type(() => OrderItemResponseDto)
    items: OrderItemResponseDto[];

    @Expose()
    billing_address: string;

    @Expose()
    shipping_address: string;

    @Expose()
    sub_total: number;

    @Expose()
    coupon_code: string;

    @Expose()
    discount_percentage: number;

    @Expose()
    total_amount: number;

    @Expose()
    notes: string;

    @Expose()
    delivery_date: Date;

    @Expose()
    createdAt: Date;

    @Expose()
    updatedAt: Date;
}
