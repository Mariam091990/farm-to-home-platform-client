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
        return { error: "Please log in first", status: 401 };
    }

    if (session.user.role !== "admin") {
        return { error: "Only admins can manage crops", status: 403 };
    }

    if (!API_URL || !INTERNAL_API_SECRET) {
        return { error: "Server configuration is missing", status: 500 };
    }

    return { session };
}

// UPDATE crop / ACTIVATE / DEACTIVATE
export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const authResult = await verifyAdmin();

        if ("error" in authResult) {
            return NextResponse.json(
                { success: false, message: authResult.error },
                { status: authResult.status }
            );
        }

        const { id } = await params;
        const body = await request.json();

        const response = await fetch(
            `${API_URL}/api/v1/crops/${id}`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    "x-internal-api-secret": INTERNAL_API_SECRET!,
                },
                body: JSON.stringify(body),
                cache: "no-store",
            }
        );

        // const data = await response.json();

        // return NextResponse.json(data, {
        //     status: response.status,
        // });

const responseText = await response.text();

let data;

try {
    data = JSON.parse(responseText);
} catch {
    console.error("Backend returned non-JSON response:", {
        status: response.status,
        responseText: responseText.slice(0, 500),
    });

    return NextResponse.json(
        {
            success: false,
            message: "Backend returned an invalid response",
            backendStatus: response.status,
            details: responseText.slice(0, 300),
        },
        { status: 502 }
    );
}

return NextResponse.json(data, {
    status: response.status,
});

    } catch (error) {
        console.error("Update crop API error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to update crop" },
            { status: 500 }
        );
    }
}

// DELETE crop
export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const authResult = await verifyAdmin();

        if ("error" in authResult) {
            return NextResponse.json(
                { success: false, message: authResult.error },
                { status: authResult.status }
            );
        }

        const { id } = await params;

        const response = await fetch(
            `${API_URL}/api/v1/crops/${id}`,
            {
                method: "DELETE",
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
        console.error("Delete crop API error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to delete crop" },
            { status: 500 }
        );
    }
}