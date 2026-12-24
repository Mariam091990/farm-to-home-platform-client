
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    LayoutDashboard,
    PackageCheck,
    // Heart,
    UserRound,
    Package,
    Home,
    CreditCard,
} from "lucide-react";
// import { authClient } from "@/lib/auth-client";
import {
    Avatar,
    AvatarFallback,
    AvatarImage,
} from "@/components/ui/avatar";

import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarGroupContent,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@/components/ui/sidebar";
import { IUser } from "@/types";

import { TUserRole } from "@/types";


const roleBasedSidebarItems: Partial<
    Record<TUserRole, { title: string; url: string; icon: typeof LayoutDashboard }[]>
> = {

    admin: [
        {
            title: "Admin Dashboard",
            url: "/dashboard/admin",
            icon: LayoutDashboard,
        },
        {
            title: "All Users",
            url: "/dashboard/admin/users",
            icon: LayoutDashboard,
        },
        {
            title: "All Crops",
            url: "/dashboard/admin/crops",
            icon: UserRound,

        },
        {
            title: "All Orders",
            url: "/dashboard/admin/all-orders",
            icon: Package,
        },
        {
            title: "All Batches",
            url: "/dashboard/admin/all-batches",
            icon: Package,
        },

       
        {
            title: "Transactions",
            url: "/dashboard/admin/transactions",
            icon: PackageCheck,
        },

        {
            title: "profile",
            url: "/dashboard/admin/profile",
            icon: UserRound,

        }
    ],
    operator: [
        {
            title: "Add Batch",
            url: "/dashboard/operator/add-batch",
            icon: Package,
        },
        {
            title: "My Batches",
            url: "/dashboard/operator/my-batches",
            icon: PackageCheck,
        },
        {
            title: "My Batches in Pre-Orders",
            url: "/dashboard/operator/mybatches-in-pre-orders",
            icon: PackageCheck,
        },
        {
            title: "Profile",
            url: "/dashboard/operator/profile",
            icon: UserRound,
        },
    ],
    user: [

        {
            title: "My Orders",
            url: "/dashboard/user/orders",
            icon: PackageCheck,
        },
        {
            title: "Payments",
            url: "/dashboard/user/payments",
            icon: CreditCard,
        },
        {
            title: "Profile",
            url: "/dashboard/user/profile",
            icon: UserRound,
        }

    ],

};

const dashboardLinks = (userRole: string) => {
    const role = userRole.toLowerCase() as TUserRole;
    return roleBasedSidebarItems[role] || [];
};

export function DashboardSidebar({ user }: { user: IUser | null }) {



    const userName = user?.name || "user";
    const userImage = user?.image || "";
    const userRole = user?.role || "user";

    const pathname = usePathname();

    const roleLinks = dashboardLinks(userRole);


    return (
        <Sidebar variant="sidebar" collapsible="icon">

            {/* Logo */}
            <SidebarHeader className="border-b border-stone-200 p-4">
                <Link href="/" className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-stone-900 text-white">
                        <Package size={20} />
                    </div>

                    <div className="group-data-[collapsible=icon]:hidden">
                        <h2 className="font-bold text-stone-900">
                            Krishi Hatt.
                        </h2>
                        <p className="text-[9px] uppercase tracking-widest text-stone-500">
                            A farmers&apos marketplace for pre-orders
                        </p>
                    </div>
                </Link>
            </SidebarHeader>

            {/* Navigation */}
            <SidebarContent>
                <SidebarGroup>
                    {/* Customer Information */}
                    <SidebarGroup>
                        <SidebarGroupLabel>
                            MENU
                        </SidebarGroupLabel>

                        <SidebarGroupContent>
                            <div className="flex items-center gap-3 rounded-xl border border-stone-200 bg-white p-3">

                                <Avatar className="h-11 w-11">
                                    <AvatarImage
                                        src={userImage}
                                        alt={userName}
                                    />
                                    <AvatarFallback className="bg-stone-200 text-stone-800 font-semibold">
                                        {userName.charAt(0).toUpperCase()}
                                    </AvatarFallback>
                                </Avatar>

                                <div className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
                                    <p className="truncate text-sm font-semibold text-stone-900">
                                        {userName}
                                    </p>

                                    <p className="text-xs capitalize text-stone-500">
                                        {userRole}
                                    </p>
                                </div>

                            </div>
                        </SidebarGroupContent>
                    </SidebarGroup>

                    <SidebarGroupContent>
                        <SidebarMenu>
                            {roleLinks.map((item) => {
                                const Icon = item.icon;

                                const isActive =
                                    pathname === item.url ||
                                    (item.url !== "/dashboard" &&
                                        pathname.startsWith(item.url + "/"));

                                return (
                                    <SidebarMenuItem key={item.url}>
                                        <SidebarMenuButton
                                            isActive={isActive}
                                            tooltip={item.title}
                                            render={<Link href={item.url} />}
                                        >
                                            <Icon />
                                            <span>{item.title}</span>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                );
                            })}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>

            {/* Footer */}
            <SidebarFooter className="border-t border-stone-200">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            tooltip="Back to Website"
                            render={<Link href="/" />}
                        >
                            <Home />
                            <span>Back to Website</span>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarFooter>

        </Sidebar>
    );
}
