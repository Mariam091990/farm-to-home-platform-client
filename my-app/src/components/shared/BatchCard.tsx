
import Image from "next/image";
import Link from "next/link";
import { CalendarDays, MapPin, Package } from "lucide-react";

export interface Batch {
    _id: string;
    cropId: string;
    cropName: string;
    category: string;
    title: string;
    description: string;
    image: string;
    district: string;
    harvestDate: string;
    totalKg: number;
    availableKg: number;
    minOrderKg: number;
    deliveryCharge: number;
    pricePerKg: number;
    status: "open" | "dispatched" | "delivered" | "cancelled";
    operatorName: string;
    operatorEmail: string;
    farmName: string;
    createdAt: string;
}

interface BatchCardProps {
    batch: Batch;
}

export default function BatchCard({ batch }: BatchCardProps) {
    const soldOut = batch.availableKg <= 0;

    const harvestDate = new Date(batch.harvestDate).toLocaleDateString(
        "en-BD",
        {
            day: "numeric",
            month: "short",
            year: "numeric",
        }
    );

    return (
        <article className="group overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg">
            {/* Image */}
            <div className="relative h-52 overflow-hidden bg-green-50">
                {batch.image ? (
                    <Image
                        src={batch.image}
                        alt={batch.cropName}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        unoptimized
                        className="object-cover transition duration-500 group-hover:scale-105"
                    />
                ) : (
                    <div className="flex h-full items-center justify-center text-green-700">
                        <Package size={48} />
                    </div>
                )}

                <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-semibold text-green-800 shadow-sm">
                    {batch.category}
                </span>

                {soldOut && (
                    <span className="absolute right-3 top-3 rounded-full bg-red-600 px-3 py-1 text-xs font-semibold text-white">
                        Sold Out
                    </span>
                )}
            </div>

            {/* Information */}
            <div className="space-y-4 p-5">
                <div>
                    <p className="text-sm font-medium text-green-700">
                        {batch.cropName}
                    </p>

                    <h3 className="mt-1 line-clamp-1 text-lg font-bold text-gray-900">
                        {batch.title}
                    </h3>

                    <p className="mt-2 line-clamp-2 text-sm leading-6 text-gray-500">
                        {batch.description}
                    </p>
                </div>

                <div className="flex flex-wrap gap-3 text-sm text-gray-600">
                    <span className="flex items-center gap-1.5">
                        <MapPin size={15} className="text-green-700" />
                        {batch.district}
                    </span>

                    <span className="flex items-center gap-1.5">
                        <CalendarDays size={15} className="text-green-700" />
                        {harvestDate}
                    </span>
                </div>

                <div className="flex items-center justify-between border-t border-gray-100 pt-4">
                    <div>
                        <p className="text-xs text-gray-500">
                            Price per kg
                        </p>
                        <p className="text-xl font-bold text-green-800">
                            ৳{batch.pricePerKg.toLocaleString("en-BD")}
                        </p>
                    </div>

                    <div className="text-right">
                        <p className="text-xs text-gray-500">
                            Available
                        </p>
                        <p className="font-semibold text-gray-800">
                            {batch.availableKg.toLocaleString("en-BD")} kg
                        </p>
                    </div>
                </div>

                <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>Farm: {batch.farmName}</span>
                    <span>Min. order: {batch.minOrderKg} kg</span>
                </div>

                <Link
                    href={`/batches/${batch._id}`}
                    className="block rounded-lg bg-green-700 px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-green-800"
                >
                    View Details
                </Link>
            </div>
        </article>
    );
}
