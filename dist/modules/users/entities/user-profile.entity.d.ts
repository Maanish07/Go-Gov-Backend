import { User } from "./user.entity";
export declare class UserProfile {
    id: string;
    userId: string;
    fullName: string;
    avatarUrl: string | null;
    dateOfBirth: string | null;
    gender: string | null;
    state: string | null;
    city: string | null;
    pincode: string | null;
    educationLevel: string | null;
    occupation: string | null;
    targetExams: string[];
    bio: string | null;
    createdAt: Date;
    updatedAt: Date;
    user: User;
}
