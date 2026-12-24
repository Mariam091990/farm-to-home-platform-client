
import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL;
const INTERNAL_API_SECRET = process.env.INTERNAL_API_SECRET;

// GET: Fetch only the authenticated operator's batches
export async function GET() {
    try {
        // 1. Check Better Auth session
        const session = await auth.api.getSession({
            headers: await headers(),
        });

        if (!session) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Please log in first",
                },
                { status: 401 }
            );
        }

        // 2. Check operator role
        if (session.user.role !== "operator") {
            return NextResponse.json(
                {
                    success: false,
                    message: "Only operators can access their batches",
                },
                { status: 403 }
            );
        }

        // 3. Check operator verification
        if (session.user.isVerified !== true) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Your operator account is not verified yet",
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

        // 4. Forward request to Express
        const response = await fetch(
            `${BACKEND_URL}/api/v1/batches/operator`,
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
        console.error("Get operator batches API error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Failed to fetch operator batches",
            },
            { status: 500 }
        );
    }
}


// POST: Create a new batch 

export async function POST(request: NextRequest) {
    try {
        // 1. Check the logged-in Better Auth session
        const session = await auth.api.getSession({
            headers: await headers(),
        });

        if (!session) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Please log in first",
                },
                { status: 401 }
            );
        }

        // 2. Check operator role
        if (session.user.role !== "operator") {
            return NextResponse.json(
                {
                    success: false,
                    message: "Only operators can create batches",
                },
                { status: 403 }
            );
        }

        // 3. Check operator verification
        if (session.user.isVerified !== true) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Your operator account is not verified yet",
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

        // 4. Read batch form data
        const body = await request.json();

        // 5. Forward request to Express
        const response = await fetch(
            `${BACKEND_URL}/api/v1/batches`,
            {
                method: "POST",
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

        const result = await response.json();

        return NextResponse.json(result, {
            status: response.status,
        });

    } catch (error) {
        console.error("Create batch API error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Failed to create batch",
            },
            { status: 500 }
        );
    }
}
