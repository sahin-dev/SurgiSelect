import { IsNotEmpty, IsNumber, IsOptional, IsString, Min } from "class-validator";

export class CreateProductInfoDto {

    @IsString()
    @IsNotEmpty()
    product_node_id: string;

    @IsNumber()
    @IsNotEmpty()
    @IsOptional()
    @Min(0)
    price: number;

    @IsNumber()
    @IsNotEmpty()
    @IsOptional()
    @Min(0)
    discount_percentage: number;

    @IsNumber()
    @IsNotEmpty()
    @IsOptional()
    @Min(0)
    discounted_price: number;
    
    @IsString()
    @IsNotEmpty()
    @IsOptional()
    description: string;

    @IsString()
    @IsOptional()
    brochure_file_url?: string;

    @IsString()
    @IsOptional()
    video_file_url?: string;

    @IsString()
    @IsOptional()
    banner_image_url?: string;
}
