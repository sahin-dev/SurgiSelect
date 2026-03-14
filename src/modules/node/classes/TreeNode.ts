import { NodeType } from "generated/prisma/enums";

export class TreeNode {
    id: string;
    name: string;
    type: NodeType | "ROOT";
    children?: TreeNode[];

    constructor(id: string, name: string, type: NodeType | "ROOT", children?: TreeNode[]) {
        this.id = id;
        this.name = name;
        this.type = type;
        if (children) {
            this.children = children;
        }
    }   
}