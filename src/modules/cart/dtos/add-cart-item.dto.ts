import { IsNotEmpty, IsNumber, IsString, Min } from "class-validator";

export class AddCartItemDto {

    @IsString()
    @IsNotEmpty()
    item_id: string;

    @IsString()
    @IsNotEmpty()
    item_title: string;

    @IsString()
    @IsNotEmpty()
    item_image: string;

    @IsNumber()
    @IsNotEmpty()
    @Min(1)
    quantity: number;

}
