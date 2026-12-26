
import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL;
const INTERNAL_API_SECRET = process.env.INTERNAL_API_SECRET;

export async function GET(
    _request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await auth.api.getSession({
            headers: await headers(),
        });

        if (!session) {
            return NextResponse.json(
                { success: false, message: "Please log in first" },
                { status: 401 }
            );
        }

        if (
            session.user.role !== "operator" ||
            session.user.isVerified !== true
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Verified operator access is required",
                },
                { status: 403 }
            );
        }

        if (!BACKEND_URL || !INTERNAL_API_SECRET) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Server configuration is missing",
                },
                { status: 500 }
            );
        }

        const { id } = await params;

        const response = await fetch(
            `${BACKEND_URL}/api/v1/batches/${id}/orders`,
            {
                method: "GET",
                headers: {
                    "x-internal-api-secret": INTERNAL_API_SECRET,
                    "x-operator-id": session.user.id,
                    "x-operator-name": session.user.name,
                    "x-operator-email": session.user.email,
                    "x-operator-farm-name": session.user.farmName || "",
                },
                cache: "no-store",
            }
        );

        const result = await response.json();

        return NextResponse.json(result, {
            status: response.status,
        });
    } catch (error) {
        console.error("Get batch orders API error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Failed to retrieve batch orders",
            },
            { status: 500 }
        );
    }
}
