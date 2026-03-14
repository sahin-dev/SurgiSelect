import { IsNotEmpty, IsString } from "class-validator";

export class AddBookmarkItemDto {

    @IsString()
    @IsNotEmpty()
    item_id: string;
}
