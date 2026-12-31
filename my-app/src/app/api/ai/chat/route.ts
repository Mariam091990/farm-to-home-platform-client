
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
    try {
        const { message } = await request.json();

        if (
            typeof message !== "string" ||
            !message.trim()
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Please enter a valid message.",
                },
                { status: 400 }
            );
        }

        const backendUrl = process.env.NEXT_PUBLIC_API_URL;

        if (!backendUrl) {
            return NextResponse.json(
                {
                    success: false,
                    message: "AI service is not configured.",
                },
                { status: 500 }
            );
        }

        const response = await fetch(
            `${backendUrl}/api/v1/ai/chat`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    message: message.trim(),
                }),
                cache: "no-store",
            }
        );

        const result = await response.json();

        return NextResponse.json(result, {
            status: response.status,
        });
    } catch {
        return NextResponse.json(
            {
                success: false,
                message:
                    "The AI assistant is temporarily unavailable. Please try again.",
            },
            { status: 500 }
        );
    }
}
