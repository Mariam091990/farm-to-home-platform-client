
import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL;
const INTERNAL_API_SECRET = process.env.INTERNAL_API_SECRET;

type RouteContext = {
    params: Promise<{ id: string }>;
};

async function getOperatorHeaders() {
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
                { success: false, message: "Your operator account is not verified" },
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
        operatorHeaders: {
            "Content-Type": "application/json",
            "x-internal-api-secret": INTERNAL_API_SECRET,
            "x-operator-id": session.user.id,
            "x-operator-name": session.user.name,
            "x-operator-email": session.user.email,
            "x-operator-farm-name": session.user.farmName || "",
        },
    };
}

async function forwardResponse(response: Response) {
    const text = await response.text();

    try {
        const result = JSON.parse(text);

        return NextResponse.json(result, {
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
}

// PATCH: Update an open batch
export async function PATCH(
    request: NextRequest,
    context: RouteContext
) {
    try {
        const { id } = await context.params;
        const authResult = await getOperatorHeaders();

        if (authResult.error) return authResult.error;

        const body = await request.json();

        const response = await fetch(
            `${BACKEND_URL}/api/v1/batches/${id}`,
            {
                method: "PATCH",
                headers: authResult.operatorHeaders,
                body: JSON.stringify(body),
                cache: "no-store",
            }
        );

        return await forwardResponse(response);
    } catch (error) {
        console.error("Update operator batch API error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to update batch" },
            { status: 500 }
        );
    }
}

// DELETE: Delete a batch
export async function DELETE(
    _request: NextRequest,
    context: RouteContext
) {
    try {
        const { id } = await context.params;
        const authResult = await getOperatorHeaders();

        if (authResult.error) return authResult.error;

        const response = await fetch(
            `${BACKEND_URL}/api/v1/batches/${id}`,
            {
                method: "DELETE",
                headers: authResult.operatorHeaders,
                cache: "no-store",
            }
        );

        return await forwardResponse(response);
    } catch (error) {
        console.error("Delete operator batch API error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to delete batch" },
            { status: 500 }
        );
    }
}
