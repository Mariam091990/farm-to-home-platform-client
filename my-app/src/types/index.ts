export type TUserRole = "admin" | "operator" | "customer";

export interface IUser {
    name: string;
    email: string;
    role: TUserRole;
    image?: string;
}