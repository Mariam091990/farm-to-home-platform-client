
"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

interface IUser {
    _id: string;
    name: string;
    email: string;
    image?: string;
    role: "user" | "operator" | "admin";
    phone?: string;
    district?: string;
    address?: string;
    farmName?: string;
    isVerified: boolean;
    emailVerified?: boolean;
    createdAt: string;
}

interface UsersResponse {
    success: boolean;
    message: string;
    data: IUser[];
}

export default function AdminUsersPage() {
    const [users, setUsers] = useState<IUser[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [updating, setUpdating] = useState<string[]>([]);

    // Fetch all users
    const fetchUsers = async () => {
        try {
            const response = await fetch("/api/admin/users", {
                cache: "no-store",
            });

            const result: UsersResponse = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Failed to fetch users");
            }

            setUsers(result.data);
            setError("");
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Something went wrong"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let cancelled = false;

        const loadUsers = async () => {
            try {
                const response = await fetch("/api/admin/users", {
                    cache: "no-store",
                });

                const result: UsersResponse = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error(
                        result.message || "Failed to fetch users"
                    );
                }

                if (!cancelled) {
                    setUsers(result.data);
                    setError("");
                }
            } catch (error) {
                if (!cancelled) {
                    setError(
                        error instanceof Error
                            ? error.message
                            : "Something went wrong"
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        void loadUsers();

        return () => {
            cancelled = true;
        };
    }, []);

    // Track updating users
    const setUserUpdating = (id: string, value: boolean) => {
        setUpdating((previous) =>
            value
                ? [...previous, id]
                : previous.filter((userId) => userId !== id)
        );
    };

    // Change user role
    const handleRoleChange = async (
        userId: string,
        role: "user" | "operator"
    ) => {
        setUserUpdating(userId, true);

        try {
            const response = await fetch(
                `/api/admin/users/${userId}/role`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ role }),
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Failed to update role"
                );
            }

            setUsers((previous) =>
                previous.map((user) =>
                    user._id === userId
                        ? {
                            ...user,
                            role,
                            isVerified:
                                role === "operator"
                                    ? user.isVerified
                                    : false,
                        }
                        : user
                )
            );

        } catch (error) {
            alert(
                error instanceof Error
                    ? error.message
                    : "Failed to update role"
            );
        } finally {
            setUserUpdating(userId, false);
        }
    };

    // Change operator verification
    const handleVerificationChange = async (
        userId: string,
        isVerified: boolean
    ) => {
        setUserUpdating(userId, true);

        try {
            const response = await fetch(
                `/api/admin/users/${userId}/verification`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ isVerified }),
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Failed to update verification"
                );
            }

            setUsers((previous) =>
                previous.map((user) =>
                    user._id === userId
                        ? { ...user, isVerified }
                        : user
                )
            );

        } catch (error) {
            alert(
                error instanceof Error
                    ? error.message
                    : "Failed to update verification"
            );
        } finally {
            setUserUpdating(userId, false);
        }
    };

    const operators = users.filter(
        (user) => user.role === "operator"
    ).length;

    const customers = users.filter(
        (user) => user.role === "user"
    ).length;

    if (loading) {
        return (
            <div className="flex min-h-75 items-center justify-center">
                <p className="text-gray-500">Loading users...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-6">
                <p className="text-red-600">{error}</p>
                <button
                    onClick={() => {
                        setLoading(true);
                        void fetchUsers();
                    }}
                    className="mt-3 rounded-md bg-black px-4 py-2 text-white"
                >
                    Try again
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-6 p-6">
            {/* Page heading */}
            <div>
                <h1 className="text-2xl font-bold text-gray-900">
                    User Management
                </h1>
                <p className="mt-1 text-sm text-gray-500">
                    Manage all registered users and operators.
                </p>
            </div>

            {/* Summary cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-lg border bg-white p-5">
                    <p className="text-sm text-gray-500">Total Users</p>
                    <h2 className="mt-2 text-2xl font-bold">
                        {users.length}
                    </h2>
                </div>

                <div className="rounded-lg border bg-white p-5">
                    <p className="text-sm text-gray-500">Operators</p>
                    <h2 className="mt-2 text-2xl font-bold">
                        {operators}
                    </h2>
                </div>

                <div className="rounded-lg border bg-white p-5">
                    <p className="text-sm text-gray-500">Users(Buyers)</p>
                    <h2 className="mt-2 text-2xl font-bold">
                        {customers}
                    </h2>
                </div>
            </div>

            {/* Users table */}
            <div className="overflow-x-auto rounded-lg border bg-white">
                <table className="w-full text-left text-sm">
                    <thead className="border-b bg-gray-50 text-gray-600">
                        <tr>
                            <th className="px-4 py-4">User</th>
                            <th className="px-4 py-4">Phone</th>
                            <th className="px-4 py-4">District</th>
                            <th className="px-4 py-4">Farm Name</th>
                            <th className="px-4 py-4">Role</th>
                            <th className="px-4 py-4">Verification</th>
                            <th className="px-4 py-4">Joined</th>
                        </tr>
                    </thead>

                    <tbody className="divide-y">
                        {users.map((user) => {
                            return (
                                <tr
                                    key={user._id}
                                    className="hover:bg-gray-50"
                                >
                                    {/* User information */}
                                    <td className="px-4 py-4">
                                        <div className="flex items-center gap-3">
                                            {user.image ? (
                                                <Image
                                                    src={user.image}
                                                    alt={user.name}
                                                    className="h-10 w-10 rounded-full object-cover"
                                                    height={100}
                                                    width={100}
                                                />
                                            ) : (
                                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-200 font-semibold">
                                                    {user.name
                                                        ?.charAt(0)
                                                        .toUpperCase()}
                                                </div>
                                            )}

                                            <div>
                                                <p className="font-medium text-gray-900">
                                                    {user.name}
                                                </p>
                                                <p className="text-xs text-gray-500">
                                                    {user.email}
                                                </p>
                                            </div>
                                        </div>
                                    </td>

                                    <td className="px-4 py-4">
                                        {user.phone || "—"}
                                    </td>

                                    <td className="px-4 py-4">
                                        {user.district || "—"}
                                    </td>

                                    <td className="px-4 py-4">
                                        {user.farmName || "—"}
                                    </td>

                                    {/* Role dropdown */}
                                   
                                        <td className="px-4 py-4">
                                            {user.role === "admin" ? (
                                                <span className="rounded-full bg-purple-50 px-3 py-1 text-xs font-medium text-purple-700">
                                                    Admin
                                                </span>
                                            ) : (
                                                <select
                                                    value={user.role}
                                                    disabled={updating.includes(user._id)}
                                                    onChange={(e) =>
                                                        handleRoleChange(
                                                            user._id,
                                                            e.target.value as "user" | "operator"
                                                        )
                                                    }
                                                    className="rounded-full border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-medium text-blue-700"
                                                >
                                                    <option value="user">User</option>
                                                    <option value="operator">Operator</option>
                                                </select>
                                            )}
                                        </td>
                                    

                                    {/* Verification dropdown */}
                                    <td className="px-4 py-4">
                                        {user.role === "operator" ? (
                                            <select
                                                value={String(user.isVerified)}
                                                disabled={updating.includes(user._id)}
                                                onChange={(e) =>
                                                    handleVerificationChange(
                                                        user._id,
                                                        e.target.value === "true"
                                                    )
                                                }
                                                className={`rounded-full border px-3 py-2 text-xs font-medium ${user.isVerified
                                                        ? "border-green-200 bg-green-50 text-green-700"
                                                        : "border-yellow-200 bg-yellow-50 text-yellow-700"
                                                    }`}
                                            >
                                                <option value="false">Unverified</option>
                                                <option value="true">Verified</option>
                                            </select>
                                        ) : (
                                            <span className="rounded-full bg-gray-50 px-3 py-1 text-xs font-medium text-gray-400">
                                               Authorized
                                            </span>
                                        )}
                                    </td>

                                    {/* Joined date */}
                                    <td className="whitespace-nowrap px-4 py-4 text-gray-500">
                                        {new Date(
                                            user.createdAt
                                        ).toLocaleDateString("en-GB")}
                                    </td>
                                </tr>
                            );
                        })}

                        {users.length === 0 && (
                            <tr>
                                <td
                                    colSpan={7}
                                    className="px-4 py-10 text-center text-gray-500"
                                >
                                    No users found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
