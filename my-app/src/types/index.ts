export type TUserRole = "admin" | "operator" | "user";

export interface IUser {
    name: string;
    email: string;
    role: TUserRole;
    image?: string;
    phone?: string;
    district?: string;
    address?: string;
    farmName?: string;
    isVerified: boolean;    
}