
import { notFound } from "next/navigation";
import BatchDetail from "./BatchDetail";
import type { Batch } from "@/components/shared/BatchCard";

interface BatchDetailsPageProps {
    params: Promise<{
        id: string;
    }>;
}

async function getBatch(id: string): Promise<Batch | null> {
    try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL;

        if (!apiUrl) {
            throw new Error("API URL is not configured");
        }

        const response = await fetch(
            `${apiUrl}/api/v1/batches/${id}`,
            {
                cache: "no-store",
            }
        );

        if (response.status === 404) {
            return null;
        }

        if (!response.ok) {
            throw new Error("Failed to fetch batch details");
        }

        const result = await response.json();

        if (!result.success || !result.data) {
            return null;
        }

        return result.data as Batch;
    } catch (error) {
        console.error("Batch details fetching error:", error);
        throw error;
    }
}

export default async function BatchDetailsPage({
    params,
}: BatchDetailsPageProps) {
    const { id } = await params;

    const batch = await getBatch(id);

    if (!batch) {
        notFound();
    }

    return <BatchDetail batch={batch} />;
}
