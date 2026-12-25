
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { connection } from "next/server";

export async function GET() {
       await connection();
    try {
        // Verify the current session
        const session = await auth.api.getSession({
            headers: await headers(),
        });

        if (!session) {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 401 }
            );
        }

        // Only admins can access the users list
        if (session.user.role !== "admin") {
            return NextResponse.json(
                { success: false, message: "Admin access required" },
                { status: 403 }
            );
        }

        const apiUrl = process.env.NEXT_PUBLIC_API_URL;
        const secret = process.env.INTERNAL_API_SECRET;

        if (!apiUrl || !secret) {
            return NextResponse.json(
                { success: false, message: "API configuration is missing" },
                { status: 500 }
            );
        }

        // Forward the request to Express
        const response = await fetch(`${apiUrl}/api/v1/users`, {
            method: "GET",
            headers: {
                "x-internal-api-secret": secret,
            },
            cache: "no-store",
        });

        const data = await response.json();

        return NextResponse.json(data, {
            status: response.status,
        });

    } catch (error) {
        console.error("Admin users API error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to retrieve users" },
            { status: 500 }
        );
    }
}
