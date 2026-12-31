"use client";

import {
    useEffect,
    useState,
    type ChangeEvent,
   
} from "react";
import {
    Upload,
    ImagePlus,
    X,
    Loader2,
    PackagePlus,
    MapPin,
    CalendarDays,
    Weight,
    Banknote,
    Leaf,
    Sparkles,
} from "lucide-react";
import Image from "next/image";
import { toast } from "react-hot-toast";

interface Crop {
    _id: string;
    name: string;
    category: string;
}

const districts = [
    "Bagerhat",
    "Bandarban",
    "Barguna",
    "Barishal",
    "Bhola",
    "Bogura",
    "Brahmanbaria",
    "Chandpur",
    "Chapainawabganj",
    "Chattogram",
    "Chuadanga",
    "Cox's Bazar",
    "Cumilla",
    "Dhaka",
    "Dinajpur",
    "Faridpur",
    "Feni",
    "Gaibandha",
    "Gazipur",
    "Gopalganj",
    "Habiganj",
    "Jamalpur",
    "Jashore",
    "Jhalokathi",
    "Jhenaidah",
    "Joypurhat",
    "Khagrachhari",
    "Khulna",
    "Kishoreganj",
    "Kurigram",
    "Kushtia",
    "Lakshmipur",
    "Lalmonirhat",
    "Madaripur",
    "Magura",
    "Manikganj",
    "Meherpur",
    "Moulvibazar",
    "Munshiganj",
    "Mymensingh",
    "Naogaon",
    "Narail",
    "Narayanganj",
    "Narsingdi",
    "Natore",
    "Netrokona",
    "Nilphamari",
    "Noakhali",
    "Pabna",
    "Panchagarh",
    "Patuakhali",
    "Pirojpur",
    "Rajbari",
    "Rajshahi",
    "Rangamati",
    "Rangpur",
    "Satkhira",
    "Shariatpur",
    "Sherpur",
    "Sirajganj",
    "Sunamganj",
    "Sylhet",
    "Tangail",
    "Thakurgaon",
];

const initialForm = {
    cropId: "",
    title: "",
    quality: "",
    description: "",
    district: "",
    harvestDate: "",
    totalKg: "",
    minOrderKg: "",
    pricePerKg: "",
    deliveryCharge: "",
};

// Returns tomorrow's date in local YYYY-MM-DD format.
const getTomorrowDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    const year = tomorrow.getFullYear();
    const month = String(tomorrow.getMonth() + 1).padStart(2, "0");
    const day = String(tomorrow.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

export default function AddBatchPage() {
    const [formData, setFormData] = useState(initialForm);

    const [crops, setCrops] = useState<Crop[]>([]);
    const [loadingCrops, setLoadingCrops] = useState(true);

    const [image, setImage] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState("");

    const [submitting, setSubmitting] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [generatingDescription, setGeneratingDescription] = useState(false);

    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const inputClass =
        "w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-green-600 focus:ring-2 focus:ring-green-100 disabled:cursor-not-allowed disabled:bg-gray-100";

    const labelClass = "mb-2 block text-sm font-semibold text-gray-700";

    // Fetch only active crops for verified operators.
    useEffect(() => {
        const fetchActiveCrops = async () => {
            try {
                setLoadingCrops(true);

                const response = await fetch("/api/operator/crops");

                const result = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error(
                        result.message || "Failed to load active crops."
                    );
                }

                setCrops(result.data || []);
            } catch (err) {
                const errorMessage =
                    err instanceof Error
                        ? err.message
                        : "Unable to load crops.";

                setError(errorMessage);
                toast.error(errorMessage);
            } finally {
                setLoadingCrops(false);
            }
        };

        fetchActiveCrops();
    }, []);

    const handleChange = (
        e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
    ) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const generateDescription = async () => {
        const selectedCrop = crops.find((crop) => crop._id === formData.cropId);
        if (!selectedCrop || !formData.title.trim() || !formData.district || !formData.quality.trim()) {
            toast.error("Choose a crop, enter a batch title, select a district, and add quality keywords first.");
            return;
        }

        try {
            setGeneratingDescription(true);
            const response = await fetch("/api/ai/description", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    cropName: selectedCrop.name,
                    title: formData.title.trim(),
                    district: formData.district,
                    quality: formData.quality.trim(),
                }),
            });
            const result = await response.json();

            if (!response.ok || !result.success || typeof result.description !== "string") {
                throw new Error(result.message || "Could not generate a description.");
            }

            setFormData((prev) => ({ ...prev, description: result.description }));
            toast.success("Description drafted. Review and edit it before publishing.");
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Could not generate a description.");
        } finally {
            setGeneratingDescription(false);
        }
    };

    const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            setError("Please select a valid image file.");
            e.target.value = "";
            return;
        }

        // The backend upload route currently accepts a maximum of 4 MB.
        if (file.size > 4 * 1024 * 1024) {
            setError("Image size must not exceed 4 MB.");
            e.target.value = "";
            return;
        }

        if (imagePreview) {
            URL.revokeObjectURL(imagePreview);
        }

        setError("");
        setMessage("");
        setImage(file);
        setImagePreview(URL.createObjectURL(file));
    };

    const removeImage = () => {
        if (imagePreview) {
            URL.revokeObjectURL(imagePreview);
        }

        setImage(null);
        setImagePreview("");
    };

    // Upload image to the existing ImgBB API route.
 const uploadImage = async (): Promise<string> => {
    if (!image) {
        throw new Error("Please select a harvest image.");
    }

    const formData = new FormData();
    formData.append("image", image);

    const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
    });

    const result = await response.json();

    const imageUrl = result.data?.displayUrl || result.data?.url;

    if (!response.ok || !result.success || !imageUrl) {
        throw new Error(
            result.message || "Image upload failed."
        );
    }

    return imageUrl;
};

    const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();

        setError("");
        setMessage("");

        if (loadingCrops) {
            setError("Please wait while active crops are loading.");
            return;
        }

        if (!crops.some((crop) => crop._id === formData.cropId)) {
            setError("Please select an available active crop.");
            return;
        }

        if (!image) {
            setError("Please upload a harvest image.");
            return;
        }

        if (!formData.harvestDate) {
            setError("Please select a harvest date.");
            return;
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const selectedDate = new Date(`${formData.harvestDate}T00:00:00`);

        if (
            Number.isNaN(selectedDate.getTime()) ||
            selectedDate <= today
        ) {
            setError("Harvest date must be a future date.");
            return;
        }

        const totalKg = Number(formData.totalKg);
        const minOrderKg = Number(formData.minOrderKg);
        const pricePerKg = Number(formData.pricePerKg);
        const deliveryCharge = Number(formData.deliveryCharge);

        const numericValues = [
            totalKg,
            minOrderKg,
            pricePerKg,
            deliveryCharge,
        ];

        if (
            numericValues.some(
                (value) => !Number.isFinite(value) || value <= 0
            )
        ) {
            setError("All quantity and pricing values must be positive numbers.");
            return;
        }

        if (minOrderKg > totalKg) {
            setError("Minimum order quantity cannot exceed total quantity.");
            return;
        }

        try {
            setSubmitting(true);
            setUploading(true);

            const imageUrl = await uploadImage();

            setUploading(false);

            const batchData = {
                cropId: formData.cropId,
                title: formData.title.trim(),
                description: formData.description.trim(),
                image: imageUrl,
                district: formData.district,
                harvestDate: selectedDate.toISOString(),
                totalKg,
                minOrderKg,
                pricePerKg,
                deliveryCharge,
            };

            const response = await fetch("/api/operator/batches", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(batchData),
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Failed to create batch."
                );
            }

            setMessage("Batch created successfully!");

            toast.success("Batch created successfully!");

            setFormData(initialForm);
            removeImage();
        } catch (err) {
            const errorMessage =
                err instanceof Error
                    ? err.message
                    : "Something went wrong. Please try again.";

            setError(errorMessage);
            toast.error(errorMessage);
        } finally {
            setSubmitting(false);
            setUploading(false);
        }
    };

    const resetForm = () => {
        setFormData(initialForm);
        removeImage();
        setError("");
        setMessage("");
    };

    return (
        <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-5xl">
                {/* Page heading */}
                <div className="mb-8">
                    <div className="mb-3 flex items-center gap-2 text-sm font-medium text-green-700">
                        <Leaf size={17} />
                        Operator Dashboard
                    </div>

                    <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                        Add New Batch
                    </h1>

                    <p className="mt-2 text-sm text-gray-500">
                        Share your fresh harvest with customers by adding a
                        new crop batch.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Crop information */}
                    <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
                        <div className="mb-6 flex items-center gap-3 border-b border-gray-100 pb-4">
                            <div className="rounded-lg bg-green-50 p-2.5 text-green-700">
                                <Leaf size={21} />
                            </div>

                            <div>
                                <h2 className="font-bold text-gray-900">
                                    Crop Information
                                </h2>
                                <p className="text-xs text-gray-500">
                                    Basic information about your harvest
                                </p>
                            </div>
                        </div>

                        <div className="grid gap-5 sm:grid-cols-2">
                            <div>
                                <label
                                    htmlFor="cropId"
                                    className={labelClass}
                                >
                                    Select Crop *
                                </label>

                                <select
                                    id="cropId"
                                    name="cropId"
                                    value={formData.cropId}
                                    onChange={handleChange}
                                    className={inputClass}
                                    required
                                    disabled={loadingCrops || crops.length === 0}
                                >
                                    <option value="">
                                        {loadingCrops
                                            ? "Loading active crops..."
                                            : crops.length === 0
                                              ? "No active crops available"
                                              : "Select an active crop"}
                                    </option>

                                    {crops.map((crop) => (
                                        <option
                                            key={crop._id}
                                            value={crop._id}
                                        >
                                            {crop.name} ({crop.category})
                                        </option>
                                    ))}
                                </select>

                                {!loadingCrops && crops.length === 0 && (
                                    <p className="mt-2 text-xs text-red-600">
                                        No active crops found. Please contact
                                        the administrator.
                                    </p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="district"
                                    className={labelClass}
                                >
                                    District *
                                </label>

                                <select
                                    id="district"
                                    name="district"
                                    value={formData.district}
                                    onChange={handleChange}
                                    className={inputClass}
                                    required
                                >
                                    <option value="">
                                        Select your district
                                    </option>

                                    {districts.map((district) => (
                                        <option
                                            key={district}
                                            value={district}
                                        >
                                            {district}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="sm:col-span-2">
                                <label
                                    htmlFor="title"
                                    className={labelClass}
                                >
                                    Batch Title *
                                </label>

                                <input
                                    id="title"
                                    name="title"
                                    value={formData.title}
                                    onChange={handleChange}
                                    placeholder="e.g. Fresh Organic Himsagar Mango"
                                    className={inputClass}
                                    maxLength={120}
                                    required
                                />
                            </div>

                            <div className="sm:col-span-2">
                                <label htmlFor="quality" className={labelClass}>
                                    Quality keywords for AI *
                                </label>
                                <input
                                    id="quality"
                                    name="quality"
                                    value={formData.quality}
                                    onChange={handleChange}
                                    placeholder="e.g. sweet, ripe, firm texture"
                                    className={inputClass}
                                    maxLength={300}
                                    required
                                />
                                <p className="mt-1.5 text-xs text-gray-500">
                                    Add a few accurate details to guide the AI draft.
                                </p>
                            </div>

                            <div className="sm:col-span-2">
                                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                                    <label htmlFor="description" className="text-sm font-semibold text-gray-700">
                                        Description *
                                    </label>
                                    <button
                                        type="button"
                                        onClick={generateDescription}
                                        disabled={generatingDescription || loadingCrops}
                                        className="inline-flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm font-semibold text-green-800 transition hover:border-green-300 hover:bg-green-100 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {generatingDescription ? (
                                            <Loader2 size={16} className="animate-spin" />
                                        ) : (
                                            <Sparkles size={16} />
                                        )}
                                        {generatingDescription ? "Writing draft..." : "AI assistant · Draft description"}
                                    </button>
                                </div>
                                <p className="mb-2 text-xs text-gray-500">
                                    Uses your crop, batch title, and district. Review the draft and edit it before publishing.
                                </p>

                                <textarea
                                    id="description"
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    placeholder="Describe the quality and freshness of your harvest..."
                                    rows={4}
                                    className={inputClass}
                                    required
                                />
                            </div>
                        </div>
                    </section>

                    {/* Image upload */}
                    <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
                        <div className="mb-5 flex items-center gap-3">
                            <div className="rounded-lg bg-green-50 p-2.5 text-green-700">
                                <ImagePlus size={21} />
                            </div>

                            <div>
                                <h2 className="font-bold text-gray-900">
                                    Harvest Image
                                </h2>
                                <p className="text-xs text-gray-500">
                                    Upload a clear image of your crop
                                </p>
                            </div>
                        </div>

                        {imagePreview ? (
                            <div className="relative max-w-md overflow-hidden rounded-xl border border-gray-200">
                                <Image
                                    src={imagePreview}
                                    alt="Selected crop preview"
                                    className="h-56 w-full object-cover"
                                    height={224}
                                    width={448}
                                    unoptimized
                                />

                                <button
                                    type="button"
                                    onClick={removeImage}
                                    className="absolute right-3 top-3 rounded-full bg-white p-2 text-red-600 shadow hover:bg-red-50"
                                    aria-label="Remove image"
                                >
                                    <X size={18} />
                                </button>
                            </div>
                        ) : (
                            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 px-5 py-10 text-center transition hover:border-green-500 hover:bg-green-50/50">
                                <Upload
                                    size={30}
                                    className="mb-3 text-green-600"
                                />

                                <span className="text-sm font-semibold text-gray-700">
                                    Click to upload an image
                                </span>

                                <span className="mt-1 text-xs text-gray-500">
                                    PNG, JPG or WEBP · Maximum 4 MB
                                </span>

                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleImageChange}
                                    className="hidden"
                                />
                            </label>
                        )}
                    </section>

                    {/* Harvest and location */}
                    <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
                        <div className="mb-6 flex items-center gap-3 border-b border-gray-100 pb-4">
                            <div className="rounded-lg bg-green-50 p-2.5 text-green-700">
                                <MapPin size={21} />
                            </div>

                            <div>
                                <h2 className="font-bold text-gray-900">
                                    Harvest & Location
                                </h2>
                                <p className="text-xs text-gray-500">
                                    Where and when will the crop be harvested?
                                </p>
                            </div>
                        </div>

                        <div className="grid gap-5 sm:grid-cols-2">
                            <div>
                                <label
                                    htmlFor="harvestDate"
                                    className={labelClass}
                                >
                                    Harvest Date *
                                </label>

                                <div className="relative">
                                    <CalendarDays
                                        size={18}
                                        className="pointer-events-none absolute left-3 top-3.5 text-gray-400"
                                    />

                                    <input
                                        id="harvestDate"
                                        type="date"
                                        name="harvestDate"
                                        value={formData.harvestDate}
                                        onChange={handleChange}
                                        min={getTomorrowDate()}
                                        className={`${inputClass} pl-10`}
                                        required
                                    />
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Quantity and pricing */}
                    <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
                        <div className="mb-6 flex items-center gap-3 border-b border-gray-100 pb-4">
                            <div className="rounded-lg bg-green-50 p-2.5 text-green-700">
                                <Banknote size={21} />
                            </div>

                            <div>
                                <h2 className="font-bold text-gray-900">
                                    Quantity & Pricing
                                </h2>
                                <p className="text-xs text-gray-500">
                                    Set your available quantity and prices
                                </p>
                            </div>
                        </div>

                        <div className="grid gap-5 sm:grid-cols-2">
                            <div>
                                <label
                                    htmlFor="totalKg"
                                    className={labelClass}
                                >
                                    Total Quantity (KG) *
                                </label>

                                <div className="relative">
                                    <Weight
                                        size={18}
                                        className="pointer-events-none absolute left-3 top-3.5 text-gray-400"
                                    />

                                    <input
                                        id="totalKg"
                                        type="number"
                                        name="totalKg"
                                        value={formData.totalKg}
                                        onChange={handleChange}
                                        placeholder="e.g. 500"
                                        min="0.01"
                                        step="0.01"
                                        className={`${inputClass} pl-10`}
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label
                                    htmlFor="minOrderKg"
                                    className={labelClass}
                                >
                                    Minimum Order (KG) *
                                </label>

                                <input
                                    id="minOrderKg"
                                    type="number"
                                    name="minOrderKg"
                                    value={formData.minOrderKg}
                                    onChange={handleChange}
                                    placeholder="e.g. 5"
                                    min="0.01"
                                    step="0.01"
                                    className={inputClass}
                                    required
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="pricePerKg"
                                    className={labelClass}
                                >
                                    Price per KG (BDT) *
                                </label>

                                <input
                                    id="pricePerKg"
                                    type="number"
                                    name="pricePerKg"
                                    value={formData.pricePerKg}
                                    onChange={handleChange}
                                    placeholder="e.g. 120"
                                    min="0.01"
                                    step="0.01"
                                    className={inputClass}
                                    required
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="deliveryCharge"
                                    className={labelClass}
                                >
                                    Delivery Charge (BDT) *
                                </label>

                                <input
                                    id="deliveryCharge"
                                    type="number"
                                    name="deliveryCharge"
                                    value={formData.deliveryCharge}
                                    onChange={handleChange}
                                    placeholder="e.g. 50"
                                    min="0.01"
                                    step="0.01"
                                    className={inputClass}
                                    required
                                />
                            </div>
                        </div>

                        <div className="mt-5 rounded-lg bg-green-50 p-4 text-sm text-green-800">
                            <p className="font-semibold">
                                Available Quantity
                            </p>

                            <p className="mt-1 text-xs text-green-700">
                                Available quantity will automatically equal
                                the total quantity when the batch is created.
                            </p>
                        </div>
                    </section>

                    {/* Operator information */}
                    <section className="rounded-xl border border-green-200 bg-green-50 p-5 sm:p-6">
                        <h2 className="font-bold text-gray-900">
                            Operator Information
                        </h2>

                        <p className="mt-2 text-sm text-gray-600">
                            Your operator name, email address, and farm name
                            are automatically retrieved from your verified
                            account session when the batch is submitted.
                        </p>

                        <p className="mt-2 text-xs text-green-800">
                            These details cannot be changed through this form.
                        </p>
                    </section>

                    {/* Feedback */}
                    {error && (
                        <div
                            role="alert"
                            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                        >
                            {error}
                        </div>
                    )}

                    {message && (
                        <div
                            role="status"
                            className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
                        >
                            {message}
                        </div>
                    )}

                    {/* Actions */}
                    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                        <button
                            type="button"
                            onClick={resetForm}
                            disabled={submitting}
                            className="rounded-lg border border-gray-300 px-6 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 disabled:opacity-50"
                        >
                            Reset Form
                        </button>

                        <button
                            type="submit"
                            disabled={submitting || loadingCrops || crops.length === 0}
                            className="flex items-center justify-center gap-2 rounded-lg bg-green-700 px-7 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {submitting ? (
                                <>
                                    <Loader2
                                        size={18}
                                        className="animate-spin"
                                    />
                                    {uploading
                                        ? "Uploading image..."
                                        : "Creating batch..."}
                                </>
                            ) : (
                                <>
                                    <PackagePlus size={18} />
                                    Create Batch
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
