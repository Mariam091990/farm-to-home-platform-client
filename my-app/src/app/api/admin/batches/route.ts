
import {NextRequest, NextResponse } from "next/server";
// import { connection } from "next/server";
// import { headers } from "next/headers";
import { auth } from "@/lib/auth";

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL;
const INTERNAL_API_SECRET = process.env.INTERNAL_API_SECRET;

export async function GET(request:NextRequest) {
    
    try {
        // await connection();
        const session = await auth.api.getSession({
            headers: request. headers,
        });

        if (!session) {
            return NextResponse.json(
                { success: false, message: "Please log in first" },
                { status: 401 }
            );
        }

        if (session.user.role !== "admin") {
            return NextResponse.json(
                { success: false, message: "Admin access required" },
                { status: 403 }
            );
        }

        if (!BACKEND_URL || !INTERNAL_API_SECRET) {
            return NextResponse.json(
                { success: false, message: "Server configuration is missing" },
                { status: 500 }
            );
        }

        const response = await fetch(
            `${BACKEND_URL}/api/v1/batches`,
            {
                headers: {
                    "x-internal-api-secret": INTERNAL_API_SECRET,
                },
                cache: "no-store",
            }
        );

        const result = await response.json();

        return NextResponse.json(result, {
            status: response.status,
        });
    } catch (error) {
        console.error("Admin batches API error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to fetch batches" },
            { status: 500 }
        );
    }
}
