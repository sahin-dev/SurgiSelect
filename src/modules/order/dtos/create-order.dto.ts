import { IsArray, IsDateString, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Min, ValidateNested } from "class-validator";
import { PaymentMethod } from "generated/prisma/enums";
import { Type } from "class-transformer";

class CreateOrderItemDto {

    @IsString()
    @IsNotEmpty()
    product_id: string;

    @IsString()
    @IsNotEmpty()
    product_title: string;

    @IsString()
    @IsNotEmpty()
    product_image: string;

    @IsNumber()
    @IsNotEmpty()
    @Min(1)
    quantity: number;
}

export class CreateOrderDto {

    @IsString()
    @IsNotEmpty()
    shipping_address: string;

    @IsString()
    @IsOptional()
    notes?: string;

    @IsDateString()
    @IsNotEmpty()
    delivery_date: string;

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => CreateOrderItemDto)
    items: CreateOrderItemDto[];
}
