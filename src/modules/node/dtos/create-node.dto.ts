import { IsEnum, IsNotEmpty, IsOptional, IsString } from "class-validator";
import { NodeType } from "generated/prisma/enums";

export class CreateNodeDto {

    @IsString()
    @IsNotEmpty()
    title: string;

    @IsString()
    @IsOptional()
    parent_id?: string;

    @IsEnum(NodeType)
    @IsNotEmpty()
    type: NodeType;
}
