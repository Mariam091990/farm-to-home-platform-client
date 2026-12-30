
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

const handleGoogleSignUp = async () => {
        const data = await authClient.signIn.social({
            provider: "google",
        });
        console.log(data);
    }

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
                             <Button onClick={handleGoogleSignUp} variant="outline" type="button">
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        viewBox="0 0 48 48"
                                        className="size-5"
                                    >
                                        <path
                                            fill="#EA4335"
                                            d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"
                                        />
                                        <path
                                            fill="#4285F4"
                                            d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.25 5.47-4.72 7.16l7.28 5.65c4.25-3.92 6.48-9.69 6.48-17.28Z"
                                        />
                                        <path
                                            fill="#FBBC05"
                                            d="M10.53 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.19a23.9 23.9 0 0 0 0 21.56l7.98-6.19Z"
                                        />
                                        <path
                                            fill="#34A853"
                                            d="M24 48c6.48 0 11.93-2.13 15.9-5.78l-7.28-5.65c-2.02 1.35-4.6 2.15-8.62 2.15-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"
                                        />
                                    </svg>
                                    Sign up with Google
                                </Button>
                                <Button
                                    onClick={() => handleSocialSignUp("github")}
                                    variant="outline"
                                    type="button"
                                > <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                                        <path
                                            fillRule="evenodd"
                                            clipRule="evenodd"
                                            d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.438 9.8 8.205 11.387.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.726-4.042-1.61-4.042-1.61-.546-1.387-1.333-1.756-1.333-1.756-1.09-.745.083-.73.083-.73 1.205.084 1.84 1.237 1.84 1.237 1.07 1.834 2.807 1.304 3.492.997.108-.775.418-1.305.762-1.605-2.665-.304-5.467-1.334-5.467-5.931 0-1.31.468-2.381 1.236-3.221-.124-.303-.536-1.524.117-3.176 0 0 1.008-.322 3.3 1.23a11.5 11.5 0 0 1 6.006 0c2.29-1.552 3.296-1.23 3.296-1.23.655 1.652.243 2.873.12 3.176.77.84 1.233 1.911 1.233 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .32.216.694.825.576A12 12 0 0 0 12 0Z"
                                        />
                                    </svg>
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
