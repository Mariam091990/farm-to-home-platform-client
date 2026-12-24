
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

        const { id } = await context.params;
        const body = await request.json();

        if (typeof body.isVerified !== "boolean") {
            return NextResponse.json(
                {
                    success: false,
                    message: "isVerified must be a boolean",
                },
                { status: 400 }
            );
        }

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

        const response = await fetch(
            `${apiUrl}/api/v1/users/${id}/verification`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    "x-internal-api-secret": secret,
                },
                body: JSON.stringify({
                    isVerified: body.isVerified,
                }),
                cache: "no-store",
            }
        );

        const data = await response.json();

        return NextResponse.json(data, {
            status: response.status,
        });

    } catch (error) {
        console.error("Update verification API error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Failed to update verification",
            },
            { status: 500 }
        );
    }
}
