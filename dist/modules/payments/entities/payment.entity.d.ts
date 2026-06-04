export declare enum PaymentStatus {
    PENDING = "pending",
    SUCCESS = "success",
    FAILED = "failed",
    REFUNDED = "refunded"
}
export declare class Payment {
    id: string;
    userId: string;
    subscriptionId: string | null;
    amount: number;
    currency: string;
    status: PaymentStatus;
    razorpayOrderId: string;
    razorpayPaymentId: string;
    createdAt: Date;
}
