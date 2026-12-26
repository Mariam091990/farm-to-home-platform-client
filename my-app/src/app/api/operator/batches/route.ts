
import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL;
const INTERNAL_API_SECRET = process.env.INTERNAL_API_SECRET;

async function getOperatorSession() {
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (!session) {
        return {
            error: NextResponse.json(
                { success: false, message: "Please log in first" },
                { status: 401 }
            ),
        };
    }

    if (session.user.role !== "operator") {
        return {
            error: NextResponse.json(
                { success: false, message: "Only operators can manage batches" },
                { status: 403 }
            ),
        };
    }

    if (session.user.isVerified !== true) {
        return {
            error: NextResponse.json(
                { success: false, message: "Operator account is not verified" },
                { status: 403 }
            ),
        };
    }

    if (!BACKEND_URL || !INTERNAL_API_SECRET) {
        return {
            error: NextResponse.json(
                { success: false, message: "Server configuration is missing" },
                { status: 500 }
            ),
        };
    }

    return {
        session,
        operatorHeaders: {
            "x-internal-api-secret": INTERNAL_API_SECRET,
            "x-operator-id": session.user.id,
            "x-operator-name": session.user.name,
            "x-operator-email": session.user.email,
            "x-operator-farm-name": session.user.farmName || "",
        },
    };
}

// GET: Fetch operator batches
export async function GET() {
    try {
        const result = await getOperatorSession();

        if (result.error) return result.error;

        const response = await fetch(
            `${BACKEND_URL}/api/v1/batches/operator`,
            {
                method: "GET",
                headers: result.operatorHeaders,
                cache: "no-store",
            }
        );

        const data = await response.json();

        return NextResponse.json(data, {
            status: response.status,
        });
    } catch (error) {
        console.error("Get operator batches error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to fetch operator batches" },
            { status: 500 }
        );
    }
}

// POST: Create batch
export async function POST(request: NextRequest) {
    try {
        const result = await getOperatorSession();

        if (result.error) return result.error;

        const body = await request.json();

        const response = await fetch(
            `${BACKEND_URL}/api/v1/batches`,
            {
                method: "POST",
                headers: {
                    ...result.operatorHeaders,
                    "Content-Type": "application/json",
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
        console.error("Create operator batch error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to create batch" },
            { status: 500 }
        );
    }
}
