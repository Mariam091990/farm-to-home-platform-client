
"use client";

import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Field,
    FieldDescription,
    FieldGroup,
    FieldLabel,
    FieldSeparator,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "react-hot-toast";

export default function SignupForm() {
    const router = useRouter();
    const [role, setRole] = useState<"user" | "operator">("user");
    const [isLoading, setIsLoading] = useState(false);

    const handleSignUp = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();

        const formData = new FormData(e.currentTarget);

        const name = String(formData.get("name") || "").trim();
        const email = String(formData.get("email") || "").trim();
        const image = String(formData.get("image") || "").trim();
        const password = String(formData.get("password") || "");
        const phone = String(formData.get("phone") || "").trim();
        const district = String(formData.get("district") || "").trim();
        const address = String(formData.get("address") || "").trim();
        const farmName = String(formData.get("farmName") || "").trim();

        if (!/[A-Z]/.test(password)) {
            toast.error("Password must contain at least one uppercase letter.");
            return;
        }

        if (!/[a-z]/.test(password)) {
            toast.error("Password must contain at least one lowercase letter.");
            return;
        }

        if (password.length < 6) {
            toast.error("Password must be at least 6 characters long.");
            return;
        }

        if (role === "operator" && !farmName) {
            toast.error("Please enter your farm name.");
            return;
        }

        setIsLoading(true);

        try {
            const { data, error } = await authClient.signUp.email({
                name,
                email,
                password,
                image,
                fetchOptions: {
                    body: {
                        phone,
                        district,
                        address,
                        farmName: role === "operator" ? farmName : undefined,
                    },
                },
            });

            if (error) {
                toast.error(error.message || "Unable to create your account.");
                return;
            }

            if (!data) {
                toast.error("Unable to create your account.");
                return;
            }

            toast.success(
                `Hello ${data.user.name}, account created successfully!`
            );

            router.push("/");
            router.refresh();
        } catch {
            toast.error("Something went wrong. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleSocialSignUp = async (provider: "github") => {
        await authClient.signIn.social({
            provider,
            callbackURL: "/",
        });
    };

    return (
        <div className="mx-auto mt-5 flex w-full max-w-xl flex-col gap-6">
            <Card>
                <CardHeader className="text-center">
                    <CardTitle className="text-xl">
                        Create Your Account
                    </CardTitle>
                </CardHeader>

                <CardContent>
                    <form onSubmit={handleSignUp}>
                        <FieldGroup>
                            <Field>
                                <Button
                                    onClick={() => handleSocialSignUp("github")}
                                    variant="outline"
                                    type="button"
                                >
                                    Sign up with GitHub
                                </Button>
                            </Field>

                            <FieldSeparator>
                                Or continue with email
                            </FieldSeparator>

                            <Field>
                                <FieldLabel htmlFor="role">
                                    Account Type
                                </FieldLabel>

                                <select
                                    id="role"
                                    value={role}
                                    onChange={(e) =>
                                        setRole(
                                            e.target.value as "user" | "operator"
                                        )
                                    }
                                    className="h-10 rounded-md border bg-background px-3 text-sm"
                                >
                                    <option value="user">User(Buyer)</option>
                                    <option value="operator">Operator</option>
                                </select>
                                <> If you are a Operator then you require admin verification for further operation.</>
                            </Field>

                            <Field>
                                <FieldLabel htmlFor="name">Full Name</FieldLabel>
                                <Input
                                    id="name"
                                    name="name"
                                    placeholder="Your full name"
                                    required
                                />
                            </Field>

                            <Field>
                                <FieldLabel htmlFor="email">Email</FieldLabel>
                                <Input
                                    id="email"
                                    name="email"
                                    type="email"
                                    placeholder="name@example.com"
                                    required
                                />
                            </Field>

                            <Field>
                                <FieldLabel htmlFor="image">Photo URL</FieldLabel>
                                <Input
                                    id="image"
                                    name="image"
                                    type="url"
                                    placeholder="https://example.com/photo.jpg"
                                />
                            </Field>

                            <Field>
                                <FieldLabel htmlFor="phone">Phone Number</FieldLabel>
                                <Input
                                    id="phone"
                                    name="phone"
                                    type="tel"
                                    placeholder="01XXXXXXXXX"
                                    required
                                />
                            </Field>

                            <Field>
                                <FieldLabel htmlFor="district">District</FieldLabel>
                                <Input
                                    id="district"
                                    name="district"
                                    placeholder="Enter your district"
                                    required
                                />
                            </Field>

                            <Field>
                                <FieldLabel htmlFor="address">Address</FieldLabel>
                                <Input
                                    id="address"
                                    name="address"
                                    placeholder="Enter your full address"
                                    required
                                />
                            </Field>

                            {role === "operator" && (
                                <Field>
                                    <FieldLabel htmlFor="farmName">
                                        Farm Name
                                    </FieldLabel>
                                    <Input
                                        id="farmName"
                                        name="farmName"
                                        placeholder="Your farm name"
                                        required
                                    />
                                    <FieldDescription>
                                       
                                    </FieldDescription>
                                </Field>
                            )}

                            <Field>
                                <FieldLabel htmlFor="password">
                                    Password
                                </FieldLabel>
                                <Input
                                    id="password"
                                    name="password"
                                    type="password"
                                    placeholder="Enter your password"
                                    required
                                />
                                <FieldDescription>
                                    Must contain an uppercase letter, a
                                    lowercase letter, and at least 6 characters.
                                </FieldDescription>
                            </Field>

                            <Field>
                                <Button type="submit" disabled={isLoading}>
                                    {isLoading ? "Creating Account..." : "Sign Up"}
                                </Button>

                                <FieldDescription className="text-center">
                                    Already have an account?{" "}
                                    <a href="/signIn" className="underline">
                                        Login
                                    </a>
                                </FieldDescription>
                            </Field>
                        </FieldGroup>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
