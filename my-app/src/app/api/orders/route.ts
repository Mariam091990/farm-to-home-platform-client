import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";

export async function POST(request: NextRequest) {
    try {
        const session = await auth.api.getSession({
            headers: await headers(),
        });

        if (!session?.user || session.user.role !== "user") {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 401 }
            );
        }

        const body = await request.json();

        const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/api/v1/orders`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-internal-api-secret":
                        process.env.INTERNAL_API_SECRET!,
                    "x-buyer-id": session.user.id,
                    "x-buyer-name": session.user.name,
                    "x-buyer-email": session.user.email,
                },
                body: JSON.stringify(body),
            }
        );

        const data = await response.json();

        return NextResponse.json(data, {
            status: response.status,
        });
    } catch {
        return NextResponse.json(
            { success: false, message: "Failed to create order" },
            { status: 500 }
        );
    }
}


export async function GET(request: NextRequest) {
    try {
        const session = await auth.api.getSession({
            headers: await headers(),
        });

        if (!session?.user || session.user.role !== "user") {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 401 }
            );
        }

        const { searchParams } = new URL(request.url);
        const status = searchParams.get("status");

        const query = status && status !== "all"
            ? `?status=${encodeURIComponent(status)}`
            : "";

        const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/api/v1/orders${query}`,
            {
                method: "GET",
                headers: {
                    "x-internal-api-secret": process.env.INTERNAL_API_SECRET!,
                    "x-buyer-id": session.user.id,
                    "x-buyer-name": session.user.name,
                    "x-buyer-email": session.user.email,
                },
                cache: "no-store",
            }
        );

        const data = await response.json();

        return NextResponse.json(data, {
            status: response.status,
        });
    } catch {
        return NextResponse.json(
            { success: false, message: "Failed to fetch orders" },
            { status: 500 }
        );
    }
}
