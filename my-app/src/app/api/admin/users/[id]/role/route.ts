
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";

interface RouteContext {
    params: Promise<{ id: string }>;
}

export async function PATCH(
    request: Request,
    context: RouteContext
) {
    try {
        // 1. Verify admin session
        const session = await auth.api.getSession({
            headers: await headers(),
        });

        if (!session) {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 401 }
            );
        }

        if (session.user.role !== "admin") {
            return NextResponse.json(
                { success: false, message: "Admin access required" },
                { status: 403 }
            );
        }

        // 2. Get user ID from URL
        const { id } = await context.params;

        // 3. Validate requested role
        const body = await request.json();

        if (!["user", "operator"].includes(body.role)) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid role. Use user or operator.",
                },
                { status: 400 }
            );
        }

        // 4. Check environment variables
        const apiUrl = process.env.NEXT_PUBLIC_API_URL;
        const secret = process.env.INTERNAL_API_SECRET;

        if (!apiUrl || !secret) {
            return NextResponse.json(
                {
                    success: false,
                    message: "API configuration is missing",
                },
                { status: 500 }
            );
        }

        // 5. Forward request to Express backend
        const response = await fetch(
            `${apiUrl}/api/v1/users/${id}/role`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    "x-internal-api-secret": secret,
                },
                body: JSON.stringify({ role: body.role }),
                cache: "no-store",
            }
        );

        const data = await response.json();

        return NextResponse.json(data, {
            status: response.status,
        });

    } catch (error) {
        console.error("Update user role API error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Failed to update user role",
            },
            { status: 500 }
        );
    }
}
