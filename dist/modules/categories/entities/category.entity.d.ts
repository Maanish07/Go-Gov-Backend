export declare class Category {
    id: string;
    name: string;
    slug: string;
    description: string;
    parentId: string | null;
    isActive: boolean;
    displayOrder: number;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date;
}
