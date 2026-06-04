export declare enum SubscriptionPlan {
    FREE = "free",
    BASIC = "basic",
    PRO = "pro",
    PREMIUM = "premium"
}
export declare enum SubscriptionStatus {
    ACTIVE = "active",
    EXPIRED = "expired",
    CANCELLED = "cancelled",
    PENDING = "pending"
}
export declare class Subscription {
    id: string;
    userId: string;
    plan: SubscriptionPlan;
    status: SubscriptionStatus;
    expiresAt: Date | null;
    price: number | null;
    createdAt: Date;
    updatedAt: Date;
}
