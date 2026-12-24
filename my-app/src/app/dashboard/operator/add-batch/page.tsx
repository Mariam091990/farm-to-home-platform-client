
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import AddBatchForm from "./AddBatchForm";

export const instant = false

export default async function AddBatchPage() {
    const session = await auth.api.getSession({
        headers: await headers(),
        query: {
            disableCookieCache: true,
        },
    });

    // Check authentication
    if (!session) {
        redirect("/login");
    }

    // Only operators can access this page
    if (session.user.role !== "operator") {
        redirect("/dashboard");
    }

    // Block unverified operators
    if (session.user.isVerified !== true) {
        redirect("/dashboard/operator");
    }

    // Verified operators can access the existing form
    return <AddBatchForm />;
}
