import { NextRequest, NextResponse } from "next/server";
// import { connection } from "next/server";
// import { headers } from "next/headers";
import { auth } from "@/lib/auth";

export async function GET(request: NextRequest) {
    try {
        // await connection();
        const session = await auth.api.getSession({
            headers: request.headers,
        });

        if (!session?.user) {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 401 }
            );
        }

        if (session.user.role !== "admin") {
            return NextResponse.json(
                { success: false, message: "Forbidden" },
                { status: 403 }
            );
        }

        const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/api/v1/payments/admin`,
            {
                method: "GET",
                headers: {
                    "x-internal-api-secret": process.env.INTERNAL_API_SECRET!,
                },
                cache: "no-store",
            }
        );

        const data = await response.json();

        return NextResponse.json(data, { status: response.status });
    } catch (error) {
        console.error("Admin payments API error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to fetch payments" },
            { status: 500 }
        );
    }
}