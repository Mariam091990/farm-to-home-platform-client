
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
    UserRound,
    Mail,
    ShieldCheck,
    Phone,
    MapPin,
    Home,
    Camera,
    Pencil,
    Loader2,
    Save,
    X,
} from "lucide-react";
import { toast } from "react-hot-toast";

import { authClient } from "@/lib/auth-client";
import {
    Avatar,
    AvatarFallback,
    AvatarImage,
} from "@/components/ui/avatar";

type ProfileUser = {
    id: string;
    name: string;
    email: string;
    image?: string | null;
    role: string;
    phone?: string | null;
    district?: string | null;
    address?: string | null;
    farmName?: string | null;
};

export default function ProfilePage() {
    const router = useRouter();

    const { data: session, isPending } = authClient.useSession();

    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(false);

    if (isPending) {
        return (
            <div className="flex min-h-100 items-center justify-center">
                <Loader2 className="animate-spin" />
            </div>
        );
    }

    if (!session?.user) {
        return <p className="p-8">Please sign in to continue.</p>;
    }

    const user = session.user as ProfileUser;
    const isOperator = user.role.toLowerCase() === "operator";

    return (
        <main className="mx-auto max-w-5xl space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-stone-900">
                    My Profile
                </h1>
                <p className="mt-1 text-sm text-stone-500">
                    View and manage your account information.
                </p>
            </div>

            <section className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
                <div className="bg-slate-900 px-6 py-10 text-white md:px-8">
                    <div className="flex flex-col items-center gap-4 sm:flex-row">
                        <Avatar className="h-20 w-20 border-2 border-white/30">
                            <AvatarImage
                                src={user.image || ""}
                                alt={user.name}
                            />
                            <AvatarFallback className="bg-white text-slate-900 text-2xl">
                                {user.name?.charAt(0).toUpperCase() || "U"}
                            </AvatarFallback>
                        </Avatar>

                        <div className="text-center sm:text-left">
                            <h2 className="text-2xl font-bold">
                                {user.name}
                            </h2>
                            <p className="mt-1 text-sm text-slate-300">
                                {user.email}
                            </p>
                            <span className="mt-3 inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-semibold capitalize">
                                {user.role}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="p-6 md:p-8">
                    <div className="mb-6 flex items-center justify-between">
                        <h3 className="text-lg font-semibold text-stone-900">
                            Personal Information
                        </h3>

                        <button
                            onClick={() => setIsEditing(true)}
                            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
                        >
                            <Pencil size={16} />
                            Edit Profile
                        </button>
                    </div>

                    <div className="grid gap-6 sm:grid-cols-2">
                        <ProfileDetail
                            icon={<UserRound size={20} />}
                            label="Full Name"
                            value={user.name}
                        />

                        <ProfileDetail
                            icon={<Phone size={20} />}
                            label="Phone Number"
                            value={user.phone}
                        />

                        <ProfileDetail
                            icon={<MapPin size={20} />}
                            label="District"
                            value={user.district}
                        />

                        <ProfileDetail
                            icon={<Home size={20} />}
                            label="Address"
                            value={user.address}
                        />

                        {isOperator && (
                            <ProfileDetail
                                icon={<Home size={20} />}
                                label="Farm Name"
                                value={user.farmName}
                            />
                        )}
                    </div>

                    <div className="my-8 border-t border-stone-200" />

                    <h3 className="mb-6 text-lg font-semibold text-stone-900">
                        Account Information
                    </h3>

                    <div className="grid gap-6 sm:grid-cols-2">
                        <ProfileDetail
                            icon={<Mail size={20} />}
                            label="Email Address"
                            value={user.email}
                        />

                        <ProfileDetail
                            icon={<ShieldCheck size={20} />}
                            label="Account Role"
                            value={user.role}
                        />
                    </div>
                </div>
            </section>

            {isEditing && (
                <EditProfileModal
                    user={user}
                    onClose={() => setIsEditing(false)}
                    loading={loading}
                    setLoading={setLoading}
                    onSuccess={() => {
                        setIsEditing(false);
                        router.refresh();
                    }}
                />
            )}
        </main>
    );
}

function ProfileDetail({
    icon,
    label,
    value,
}: {
    icon: React.ReactNode;
    label: string;
    value?: string | null;
}) {
    return (
        <div className="flex items-start gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
                {icon}
            </div>
            <div>
                <p className="text-sm text-stone-500">{label}</p>
                <p className="mt-1 font-medium capitalize text-stone-900">
                    {value || "Not provided"}
                </p>
            </div>
        </div>
    );
}

function EditProfileModal({
    user,
    onClose,
    loading,
    setLoading,
    onSuccess,
}: {
    user: ProfileUser;
    onClose: () => void;
    loading: boolean;
    setLoading: (value: boolean) => void;
    onSuccess: () => void;
}) {
    const [name, setName] = useState(user.name || "");
    const [phone, setPhone] = useState(user.phone || "");
    const [district, setDistrict] = useState(user.district || "");
    const [address, setAddress] = useState(user.address || "");
    const [farmName, setFarmName] = useState(user.farmName || "");
    const [image, setImage] = useState<File | null>(null);
    const [preview, setPreview] = useState(user.image || "");

    const isOperator = user.role.toLowerCase() === "operator";

    const handleImage = (file?: File) => {
        if (!file) return;

        if (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024) {
            toast.error("Select an image smaller than 5MB.");
            return;
        }

        setImage(file);
        setPreview(URL.createObjectURL(file));
    };

    const handleSave = async (event: React.FormEvent) => {
        event.preventDefault();
        setLoading(true);

        try {
            let imageUrl = user.image || "";

            if (image) {
                const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

                if (!apiKey) {
                    throw new Error("ImgBB API key is missing.");
                }

                const formData = new FormData();
                formData.append("image", image);

                const response = await fetch(
                    `https://api.imgbb.com/1/upload?key=${apiKey}`,
                    { method: "POST", body: formData }
                );

                const result = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error("Image upload failed.");
                }

                imageUrl = result.data.url;
            }

            const result = await authClient.updateUser({
                name,
                image: imageUrl,
                phone,
                district,
                address,
                ...(isOperator ? { farmName } : {}),
            });

            if (result.error) {
                throw new Error(result.error.message);
            }

            toast.success("Profile updated successfully!");
            onSuccess();

        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Profile update failed."
            );
        } finally {
            setLoading(false);
        }
    };

    const inputClass =
        "w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-100";

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-xl">
                <div className="sticky top-0 flex items-center justify-between border-b bg-white p-5">
                    <div>
                        <h2 className="text-xl font-bold text-stone-900">
                            Edit Profile
                        </h2>
                        <p className="text-xs text-stone-500">
                            Update your personal information.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-2 hover:bg-stone-100"
                        aria-label="Close"
                    >
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSave} className="space-y-5 p-5">
                    <div className="flex items-center gap-4">
                        <Avatar className="h-16 w-16">
                            <AvatarImage src={preview} />
                            <AvatarFallback>
                                {name.charAt(0).toUpperCase() || "U"}
                            </AvatarFallback>
                        </Avatar>

                        <label className="cursor-pointer rounded-lg border border-stone-300 px-4 py-2 text-sm font-medium hover:bg-stone-50">
                            <Camera className="mr-2 inline" size={16} />
                            Change Photo
                            <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => handleImage(e.target.files?.[0])}
                            />
                        </label>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <Field label="Full Name">
                            <input
                                required
                                className={inputClass}
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                            />
                        </Field>

                        <Field label="Phone Number">
                            <input
                                className={inputClass}
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                            />
                        </Field>

                        <Field label="District">
                            <input
                                className={inputClass}
                                value={district}
                                onChange={(e) => setDistrict(e.target.value)}
                            />
                        </Field>

                        <Field label="Address">
                            <input
                                className={inputClass}
                                value={address}
                                onChange={(e) => setAddress(e.target.value)}
                            />
                        </Field>

                        {isOperator && (
                            <Field label="Farm Name">
                                <input
                                    className={inputClass}
                                    value={farmName}
                                    onChange={(e) => setFarmName(e.target.value)}
                                />
                            </Field>
                        )}
                    </div>

                    <div className="border-t pt-4">
                        <Field label="Email (Read-only)">
                            <input
                                readOnly
                                className={`${inputClass} bg-stone-100 text-stone-500`}
                                value={user.email}
                            />
                        </Field>

                        <div className="mt-4">
                            <Field label="Role (Read-only)">
                                <input
                                    readOnly
                                    className={`${inputClass} bg-stone-100 capitalize text-stone-500`}
                                    value={user.role}
                                />
                            </Field>
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 border-t pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={loading}
                            className="rounded-lg border px-4 py-2.5 text-sm font-medium hover:bg-stone-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={loading}
                            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-60"
                        >
                            {loading ? (
                                <Loader2 size={16} className="animate-spin" />
                            ) : (
                                <Save size={16} />
                            )}
                            {loading ? "Saving..." : "Save Changes"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

function Field({
    label,
    children,
}: {
    label: string;
    children: React.ReactNode;
}) {
    return (
        <div className="space-y-2">
            <label className="text-sm font-medium text-stone-700">
                {label}
            </label>
            {children}
        </div>
    );
}
