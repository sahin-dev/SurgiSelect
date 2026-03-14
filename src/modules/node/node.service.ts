import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreateNodeDto } from "./dtos/create-node.dto";
import { UpdateNodeDto } from "./dtos/update-node.dto";
import { CreateProductInfoDto } from "./dtos/create-product-info.dto";
import { UpdateProductInfoDto } from "./dtos/update-product-info.dto";
import { NodeType } from "generated/prisma/enums";
import { BookmarkService } from "../bookmark/bookmark.service";
import * as fs from "fs";
import * as path from "path";
import { TreeNode } from "./classes/TreeNode";

@Injectable()
export class NodeService {

    constructor(
        private readonly prismaService: PrismaService,
        private readonly bookmarkService: BookmarkService,
    ) { }

    /**
     * Create a new node (OPTION or PRODUCT)
     */
    async createNode(createNodeDto: CreateNodeDto) {
        // If parent_id is provided, verify parent exists
        if (createNodeDto.parent_id) {
            const parentNode = await this.prismaService.node.findUnique({
                where: { id: createNodeDto.parent_id },
            });

            if (!parentNode) {
                throw new NotFoundException("Parent node not found");
            }
        }

        const node = await this.prismaService.node.create({
            data: {
                title: createNodeDto.title,
                parent_id: createNodeDto.parent_id ?? null,
                type: createNodeDto.type,
            },
        });

        return node;
    }

    /**
     * Attach product info to a PRODUCT type node
     */
    async createProductInfo(createProductInfoDto: CreateProductInfoDto, brochureFile?: Express.Multer.File, videoFile?: Express.Multer.File, bannerImageFile?: Express.Multer.File) {
        const node = await this.prismaService.node.findUnique({
            where: { id: createProductInfoDto.product_node_id },
        });

        if (!node) {
            throw new NotFoundException("Node not found");
        }

        if (node.type !== NodeType.PRODUCT) {
            throw new BadRequestException("Product info can only be attached to PRODUCT type nodes");
        }

        // Check if product info already exists for this node
        const existingProductInfo = await this.prismaService.productInfo.findUnique({
            where: { product_node_id: createProductInfoDto.product_node_id },
        });

        if (existingProductInfo) {
            throw new BadRequestException("Product info already exists for this node");
        }

        // Store brochure file path if file is provided
        let brochureFilePath: string | null = null;
        if (brochureFile) {
            brochureFilePath = brochureFile.path;
        }
        // Store video file path if file is provided
        let videoFilePath: string | null = null;
        if (videoFile) {
            videoFilePath = videoFile.path;
        }
        // Store banner image file path if file is provided
        let bannerImageFilePath: string | null = null;
        if (bannerImageFile) {
            bannerImageFilePath = bannerImageFile.path;
        }

        const productInfo = await this.prismaService.productInfo.create({
            data: {
                product_node_id: createProductInfoDto.product_node_id,
                price: createProductInfoDto.price,
                description:createProductInfoDto.description,
                discount_percentage: createProductInfoDto.discount_percentage,
                discounted_price: createProductInfoDto.discounted_price,
                brochure_file_url: brochureFilePath,
                video_file_url: videoFilePath,
                banner_image_url: bannerImageFilePath,
                title: node.title
            },
        });

        return productInfo;
    }

    /**
     * Update a node
     */
    async updateNode(nodeId: string, updateNodeDto: UpdateNodeDto) {
        const node = await this.prismaService.node.findUnique({
            where: { id: nodeId },
        });

        if (!node) {
            throw new NotFoundException("Node not found");
        }

        const updatedNode = await this.prismaService.node.update({
            where: { id: nodeId },
            data: updateNodeDto,
            include: { product_info: true },
        });

        return updatedNode;
    }

    /**
     * Update product info
     */
    async updateProductInfo(
        productInfoId: string,
        updateProductInfoDto: UpdateProductInfoDto,
        brochureFile?: Express.Multer.File,
        videoFile?: Express.Multer.File,
        bannerImageFile?: Express.Multer.File
    ) {
        const productInfo = await this.prismaService.productInfo.findUnique({
            where: { id: productInfoId },
        });

        if (!productInfo) {
            throw new NotFoundException("Product info not found");
        }

        // If new brochure file is provided, delete old brochure file if it exists
        if (brochureFile && productInfo.brochure_file_url) {
            try {
                const oldFilePath = path.join(process.cwd(), productInfo.brochure_file_url);
                if (fs.existsSync(oldFilePath)) {
                    fs.unlinkSync(oldFilePath);
                }
            } catch (error) {
                console.error("Error deleting old brochure file:", error);
            }
        }

        // If new video file is provided, delete old video file if it exists
        if (videoFile && productInfo.video_file_url) {
            try {
                const oldFilePath = path.join(process.cwd(), productInfo.video_file_url);
                if (fs.existsSync(oldFilePath)) {
                    fs.unlinkSync(oldFilePath);
                }
            } catch (error) {
                console.error("Error deleting old video file:", error);
            }
        }
        // If new banner image file is provided, delete old banner image file if it exists
        if (bannerImageFile && productInfo.banner_image_url) {
            try {                
                const oldFilePath = path.join(process.cwd(), productInfo.banner_image_url);
                if (fs.existsSync(oldFilePath)) {
                    fs.unlinkSync(oldFilePath);
                }
            } catch (error) {
                console.error("Error deleting old banner image file:", error);
            }
        }
        // Prepare update data
        const updateData: any = { ...updateProductInfoDto };

        // If new brochure file is provided, update the path
        if (brochureFile) {
            updateData.brochure_file_url = brochureFile.path;
        }

        // If new video file is provided, update the path
        if (videoFile) {
            updateData.video_file_url = videoFile.path;
        }

        // If new banner image file is provided, update the path
        if (bannerImageFile) {
            updateData.banner_image_url = bannerImageFile.path;
        }

        const updatedProductInfo = await this.prismaService.productInfo.update({
            where: { id: productInfoId },
            data: updateData,
        });

        return updatedProductInfo;
    }

    /**
     * Delete a node and its associated product info
     */
    async deleteNode(nodeId: string) {
        const node = await this.prismaService.node.findUnique({
            where: { id: nodeId },
            include: { product_info: true },
        });

        if (!node) {
            throw new NotFoundException("Node not found");
        }

        // Delete associated product info and its files first if it exists
        if (node.product_info) {
            // Delete brochure file if exists
            if (node.product_info.brochure_file_url) {
                try {
                    const brochurePath = path.join(process.cwd(), node.product_info.brochure_file_url);
                    if (fs.existsSync(brochurePath)) {
                        fs.unlinkSync(brochurePath);
                    }
                } catch (error) {
                    console.error("Error deleting brochure file:", error);
                }
            }

            // Delete video file if exists
            if (node.product_info.video_file_url) {
                try {
                    const videoPath = path.join(process.cwd(), node.product_info.video_file_url);
                    if (fs.existsSync(videoPath)) {
                        fs.unlinkSync(videoPath);
                    }
                } catch (error) {
                    console.error("Error deleting video file:", error);
                }
            }

            if(node.product_info.banner_image_url) {
                try {
                    const bannerImagePath = path.join(process.cwd(), node.product_info.banner_image_url);
                    if (fs.existsSync(bannerImagePath)) {
                        fs.unlinkSync(bannerImagePath);
                    }
                } catch (error) {
                    console.error("Error deleting banner image file:", error);
                }
            }

            await this.prismaService.productInfo.delete({
                where: { id: node.product_info.id },
            });
        }

        // Delete associated bookmark items
        await this.prismaService.bookMarkItem.deleteMany({
            where: { item_id: nodeId },
        });

        await this.prismaService.node.delete({
            where: { id: nodeId },
        });

        return { message: "Node deleted successfully" };
    }

    /**
     * Get a single node by ID with product info and bookmark status
     */
    async getNodeById(nodeId: string, userId?: string) {
        const node = await this.prismaService.node.findUnique({
            where: { id: nodeId },
            include: { product_info: true },
        });

        if (!node) {
            throw new NotFoundException("Node not found");
        }

        const is_bookmarked = userId
            ? await this.bookmarkService.isItemBookmarked(userId, nodeId)
            : false;

        return { ...node, ...(node.type === NodeType.PRODUCT ? { is_bookmarked } : {}) };
    }

    /**
     * Get child nodes by parent_id. If no parent_id, returns root-level nodes.
     */
    async getChildNodes(parentId?: string, userId?: string) {
        const nodes = await this.prismaService.node.findMany({
            where: { parent_id: parentId ?? null },
            include: { product_info: true },
            orderBy: { createdAt: "desc" },
        });

        const nodesWithBookmark = await Promise.all(
            nodes.map(async (node) => {
                const is_bookmarked = userId
                    ? await this.bookmarkService.isItemBookmarked(userId, node.id)
                    : false;
                return { ...node, is_bookmarked };
            }),
        );
    

        return nodesWithBookmark;
    }

    /**
     * Get all product type nodes with product info (paginated)
     */
    async getAllProducts(page: number, limit: number, userId?: string) {
        const skip = (page - 1) * limit;

        const totalProducts = await this.prismaService.node.count({
            where: { type: NodeType.PRODUCT },
        });

        const products = await this.prismaService.node.findMany({
            where: { type: NodeType.PRODUCT },
            include: { product_info: true },
            skip,
            take: limit,
            orderBy: { createdAt: "desc" },
        });

        const productsWithBookmark = await Promise.all(
            products.map(async (product) => {
                const is_bookmarked = userId
                    ? await this.bookmarkService.isItemBookmarked(userId, product.id)
                    : false;
                return { ...product, is_bookmarked };
            }),
        );

        return { products: productsWithBookmark, totalProducts };
    }

    async  getFullTreeView  () {
        const root = new TreeNode("root", "Root", "ROOT", []);
       
        await this.buildTree(root)

        return root;

    }

    async buildTree(root:TreeNode) {
        
        const children = await this.getChildNodes(root.type === "ROOT" ? undefined : root.id, undefined);
       
        root.children = children.map(child => {
            const treeNode = new TreeNode(child.id, child.title, child.type, []);
            return treeNode;
        });
        for (const child of root.children) {
            if (child.type !== "PRODUCT") {
                await this.buildTree(child);
            }
        }
        
    }
}
