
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

        const { orderId } = await request.json();

        if (!orderId) {
            return NextResponse.json(
                { success: false, message: "Order ID is required" },
                { status: 400 }
            );
        }

        const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/api/v1/payments/checkout`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-internal-api-secret": process.env.INTERNAL_API_SECRET!,
                    "x-buyer-id": session.user.id,
                    "x-buyer-name": session.user.name,
                    "x-buyer-email": session.user.email,
                },
                body: JSON.stringify({ orderId }),
            }
        );

        const data = await response.json();

        return NextResponse.json(data, {
            status: response.status,
        });
    } catch {
        return NextResponse.json(
            {
                success: false,
                message: "Failed to start Stripe Checkout",
            },
            { status: 500 }
        );
    }
}
