
import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL;
const INTERNAL_API_SECRET = process.env.INTERNAL_API_SECRET;

type RouteContext = {
    params: Promise<{ id: string }>;
};

export async function PATCH(
    request: NextRequest,
    context: RouteContext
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
                    message: "Verified operator access required",
                },
                { status: 403 }
            );
        }

        if (!BACKEND_URL || !INTERNAL_API_SECRET) {
            return NextResponse.json(
                { success: false, message: "Server configuration is missing" },
                { status: 500 }
            );
        }

        const { id } = await context.params;
        const body = await request.json();

        const response = await fetch(
            `${BACKEND_URL}/api/v1/batches/${id}/status`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    "x-internal-api-secret": INTERNAL_API_SECRET,
                    "x-operator-id": session.user.id,
                    "x-operator-name": session.user.name,
                    "x-operator-email": session.user.email,
                    "x-operator-farm-name": session.user.farmName || "",
                },
                body: JSON.stringify(body),
                cache: "no-store",
            }
        );

        const text = await response.text();

        try {
            return NextResponse.json(JSON.parse(text), {
                status: response.status,
            });
        } catch {
            console.error("Backend returned non-JSON response:", text);

            return NextResponse.json(
                {
                    success: false,
                    message: "Backend returned an invalid response",
                },
                { status: response.status >= 400 ? response.status : 502 }
            );
        }
    } catch (error) {
        console.error("Update batch status API error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to update batch status" },
            { status: 500 }
        );
    }
}
