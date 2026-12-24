
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
    try {
        const apiKey = process.env.IMGBB_API_KEY;

        if (!apiKey) {
            return NextResponse.json(
                {
                    success: false,
                    message: "ImgBB API key is missing",
                },
                { status: 500 }
            );
        }

        const formData = await request.formData();
        const image = formData.get("image");

        if (!(image instanceof File)) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Please provide an image",
                },
                { status: 400 }
            );
        }

        if (!image.type.startsWith("image/")) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Only image files are allowed",
                },
                { status: 400 }
            );
        }

        if (image.size > 5 * 1024 * 1024) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Image size must not exceed 5 MB",
                },
                { status: 400 }
            );
        }

        const uploadData = new FormData();
        uploadData.append("image", image);

        const response = await fetch(
            `https://api.imgbb.com/1/upload?key=${apiKey}`,
            {
                method: "POST",
                body: uploadData,
                cache: "no-store",
            }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
            console.error("ImgBB API error:", result);

            return NextResponse.json(
                {
                    success: false,
                    message:
                        result.error?.message || "ImgBB image upload failed",
                },
                { status: 502 }
            );
        }

        return NextResponse.json({
            success: true,
            data: {
                url: result.data.url,
                displayUrl: result.data.display_url,
                deleteUrl: result.data.delete_url,
            },
        });
    } catch (error) {
        console.error("Image upload error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Something went wrong during image upload",
            },
            { status: 500 }
        );
    }
}
