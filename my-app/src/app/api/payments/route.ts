import { NextRequest, NextResponse } from "next/server";
// import { headers } from "next/headers";
import { auth } from "@/lib/auth";

export const GET = async (request: NextRequest) => {
    try {
        //   await connection();
        // 1. Verify the logged-in user
        const session = await auth.api.getSession({
            headers: request.headers,
        });

        if (!session?.user) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Authentication required",
                },
                { status: 401 }
            );
        }

        // 2. Only buyers can access payment history
        if (session.user.role !== "user") {
            return NextResponse.json(
                {
                    success: false,
                    message: "Only buyers can access payment history",
                },
                { status: 403 }
            );
        }

        // 3. Forward query parameters
        const searchParams = request.nextUrl.searchParams.toString();
        const query = searchParams ? `?${searchParams}` : "";

        // 4. Request payment history from Express backend
        const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/api/v1/payments${query}`,
            {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    // "x-internal-secret": process.env.INTERNAL_API_SECRET!,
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
    } catch (error) {
        console.error("Payment history API error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Failed to retrieve payment history",
            },
            { status: 500 }
        );
    }
};