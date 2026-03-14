import { BadRequestException, Body, Controller, Delete, Get, Param, Patch, Post, Query, Req, UploadedFiles, UseInterceptors } from "@nestjs/common";
import { NodeService } from "./node.service";
import { CreateNodeDto } from "./dtos/create-node.dto";
import { CreateProductInfoDto } from "./dtos/create-product-info.dto";
import { UpdateNodeDto } from "./dtos/update-node.dto";
import { UpdateProductInfoDto } from "./dtos/update-product-info.dto";
import { Roles } from "src/common/decorators/role.decorator";
import { UserRole } from "generated/prisma/enums";
import { Public } from "src/common/decorators/public.decorator";
import { ResponseMessage } from "src/common/decorators/apiResponseMessage.decorator";
import { plainToInstance } from "class-transformer";
import { NodeResponseDto } from "./dtos/node-response.dto";
import { PaginationDto } from "src/common/dtos/pagination.dto";
import { TokenPayload } from "../auth/types/TokenPayload.type";
import { FileFieldsInterceptor } from "@nestjs/platform-express";
import { diskStorage } from "multer";
import { randomUUID } from "crypto";

@Controller({
    path: "nodes",
})
export class NodeController {

    constructor(private readonly nodeService: NodeService) { }

    /**
     * Create a new node (ADMIN only)
     */
    @Post()
    @Roles(UserRole.ADMIN)
    @ResponseMessage("Node created successfully")
    async createNode(@Body() createNodeDto: CreateNodeDto) {
        console.log("Creating node with data:", createNodeDto);
        const node = await this.nodeService.createNode(createNodeDto);

        return plainToInstance(NodeResponseDto, node, {
            excludeExtraneousValues: true,
        });
    }

    /**
     * Create product info for a PRODUCT node (ADMIN only)
     */
    @UseInterceptors(
        FileFieldsInterceptor([
            {
                name: "brochure_file",
                maxCount: 1,
                
            },
            {
                name: "video_file",
                maxCount: 1,
            },
            {
                name: "banner_image",
                maxCount: 1,
            }
        ], {
            limits: { fileSize: 100 * 1024 * 1024 }, // 100MB per file
            storage: diskStorage({
                destination: "./uploads/products",
                
                filename: (req, file, cb) => {
                    const uuid = randomUUID().toString();
                    const ext = file.originalname.split(".").pop();
                    const fieldName = file.fieldname;
                    cb(null, `${fieldName}_${uuid}.${ext}`);
                }
            }),
            fileFilter: (req, file, cb) => {
                const allowedMimeTypes = {
                    "brochure_file":[ "application/pdf"],
                    "video_file": ["video/mp4"],
                    "banner_image": ["image/jpeg", "image/png", "image/jpg"],
                };
           
                if (allowedMimeTypes[file.fieldname]?.includes(file.mimetype)) {
                    cb(null, true);
                } else {
                    cb(new BadRequestException("Invalid file type"), false);
                }
            }
        })
    )
    @Post("product-info")
    @Roles(UserRole.ADMIN)
    @ResponseMessage("Product info created successfully")
    async createProductInfo(
        @Body() createProductInfoDto: CreateProductInfoDto,
        @UploadedFiles() files?: { brochure_file?: Express.Multer.File[]; video_file?: Express.Multer.File[], banner_image?: Express.Multer.File[] }
    ) {
        const brochureFile = files?.brochure_file?.[0];
        const videoFile = files?.video_file?.[0];
        const bannerImageFile = files?.banner_image?.[0];
        const productInfo = await this.nodeService.createProductInfo(createProductInfoDto, brochureFile, videoFile, bannerImageFile);
        return productInfo;
    }

    /**
     * Get all products (paginated, PUBLIC)
     */
    @Get("products")
    @Public()
    @ResponseMessage("Products fetched successfully")
    async getAllProducts(@Req() request: Request, @Query() paginationDto: PaginationDto) {
        const tokenPayload = request['payload'] as TokenPayload | undefined;
        const result = await this.nodeService.getAllProducts(paginationDto.page, paginationDto.limit, tokenPayload?.id);
        return result;
    }

   

    /**
     * Get child nodes by parent_id query param, or root nodes if none provided (PUBLIC)
     */
    @Get()
    @ResponseMessage("Nodes fetched successfully")
    async getChildNodes(@Req() request: Request, @Query("parent_id") parentId?: string) {
        const tokenPayload = request['payload'] as TokenPayload | undefined;
        const nodes = await this.nodeService.getChildNodes(parentId, tokenPayload?.id);

        return plainToInstance(NodeResponseDto, nodes, {
            excludeExtraneousValues: true,
        });
    }

    /**
     * Update a node (ADMIN only)
     */
    @Patch(":id")
    @Roles(UserRole.ADMIN)
    @ResponseMessage("Node updated successfully")
    async updateNode(@Param("id") id: string, @Body() updateNodeDto: UpdateNodeDto) {
        const node = await this.nodeService.updateNode(id, updateNodeDto);

        return plainToInstance(NodeResponseDto, node, {
            excludeExtraneousValues: true,
        });
    }

    /**
     * Update product info (ADMIN only)
     */
    @UseInterceptors(
        FileFieldsInterceptor([
            {
                name: "brochure_file",
                maxCount: 1,
            },
            {
                name: "video_file",
                maxCount: 1,
            },
            {
                name: "banner_image",
                maxCount: 1,
            }
        ], {
            limits: { fileSize: 100 * 1024 * 1024 }, // 100MB per file
            storage: diskStorage({
                destination: "./uploads/products",
                filename: (req, file, cb) => {
                    const uuid = randomUUID().toString();
                    const ext = file.originalname.split(".").pop();
                    const fieldName = file.fieldname;
                    cb(null, `${fieldName}_${uuid}.${ext}`);
                }
            }),
            fileFilter: (req, file, cb) => {
                const allowedMimeTypes = {
                    "brochure_file":[ "application/pdf"],
                    "video_file": ["video/mp4"],
                    "banner_image": ["image/jpeg", "image/png", "image/jpg"],
                };
           
                if (allowedMimeTypes[file.fieldname]?.includes(file.mimetype)) {
                    cb(null, true);
                } else {
                    cb(new BadRequestException("Invalid file type"), false);
                }
            }
        })
    )
    @Patch("product-info/:id")
    @Roles(UserRole.ADMIN)
    @ResponseMessage("Product info updated successfully")
    async updateProductInfo(
        @Param("id") id: string,
        @Body() updateProductInfoDto: UpdateProductInfoDto,
        @UploadedFiles() files?: { brochure_file?: Express.Multer.File[]; video_file?: Express.Multer.File[], banner_image?: Express.Multer.File[] }
    ) {
        const brochureFile = files?.brochure_file?.[0];
        const videoFile = files?.video_file?.[0];
        const bannerImageFile = files?.banner_image?.[0];
        const productInfo = await this.nodeService.updateProductInfo(id, updateProductInfoDto, brochureFile, videoFile, bannerImageFile);
        return productInfo;
    }

    /*
        * Get the entire node tree (PUBLIC)
        */

    @Get("tree")
    async getNodeTree() {
        const tree = await this.nodeService.getFullTreeView();
        return tree;
    }

    /**
     * Delete a node (ADMIN only)
     */
    @Delete(":id")
    @Roles(UserRole.ADMIN)
    @ResponseMessage("Node deleted successfully")
    async deleteNode(@Param("id") id: string) {
        return await this.nodeService.deleteNode(id);
    }
     /**
     * Get a single node by ID (PUBLIC)
     */
    @Get(":id")
    @Public()
    @ResponseMessage("Node fetched successfully")
    async getNodeById(@Req() request: Request, @Param("id") id: string) {
        const tokenPayload = request['payload'] as TokenPayload | undefined;
        const node = await this.nodeService.getNodeById(id, tokenPayload?.id);

        return plainToInstance(NodeResponseDto, node, {
            excludeExtraneousValues: true,
        });
    }
   

}
