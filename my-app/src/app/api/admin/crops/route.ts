import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const INTERNAL_API_SECRET = process.env.INTERNAL_API_SECRET;

async function verifyAdmin() {
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (!session) {
        return {
            error: "Please log in first",
            status: 401,
        };
    }

    if (session.user.role !== "admin") {
        return {
            error: "Only admins can manage crops",
            status: 403,
        };
    }

    if (!API_URL || !INTERNAL_API_SECRET) {
        return {
            error: "Server configuration is missing",
            status: 500,
        };
    }

    return { session };
}

// GET all crops
export async function GET() {
    try {
        const authResult = await verifyAdmin();

        if ("error" in authResult) {
            return NextResponse.json(
                { success: false, message: authResult.error },
                { status: authResult.status }
            );
        }

        const response = await fetch(
            `${API_URL}/api/v1/crops`,
            {
                headers: {
                    "x-internal-api-secret": INTERNAL_API_SECRET!,
                },
                cache: "no-store",
            }
        );

        const data = await response.json();

        return NextResponse.json(data, {
            status: response.status,
        });
    } catch (error) {
        console.error("Get crops API error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to fetch crops" },
            { status: 500 }
        );
    }
}

// CREATE crop
export async function POST(request: NextRequest) {
    try {
        const authResult = await verifyAdmin();

        if ("error" in authResult) {
            return NextResponse.json(
                { success: false, message: authResult.error },
                { status: authResult.status }
            );
        }

        const body = await request.json();

        const response = await fetch(
            `${API_URL}/api/v1/crops`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-internal-api-secret": INTERNAL_API_SECRET!,
                },
                body: JSON.stringify(body),
                cache: "no-store",
            }
        );

        const data = await response.json();

        return NextResponse.json(data, {
            status: response.status,
        });
    } catch (error) {
        console.error("Create crop API error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to create crop" },
            { status: 500 }
        );
    }
}