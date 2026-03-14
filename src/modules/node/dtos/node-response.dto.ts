import { Expose, Type } from "class-transformer";

export class ProductInfoResponseDto {
    @Expose()
    id: string;
    
    @Expose()
    title: string;

    @Expose()
    description: string;

    @Expose()
    brochure_file_url: string;

    @Expose()
    video_file_url: string;

    @Expose()
    banner_image_url: string;
}

export class NodeResponseDto {

    @Expose()
    id: string;

    @Expose()
    title: string;

    @Expose()
    parent_id: string;

    @Expose()
    type: string;

    @Expose()
    @Type(() => ProductInfoResponseDto)
    product_info: ProductInfoResponseDto;

    @Expose()
    is_bookmarked: boolean;

    @Expose()
    createdAt: Date;

    @Expose()
    updatedAt: Date;
}
