"use client";

import { useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

export default function ChangePasswordForm() {
    const [showPasswords, setShowPasswords] = useState({
        current: false,
        new: false,
        confirm: false,
    });

    const [formData, setFormData] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
        setError("");
    };

    const toggleVisibility = (field: keyof typeof showPasswords) => {
        setShowPasswords((prev) => ({
            ...prev,
            [field]: !prev[field],
        }));
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError("");

        if (
            !formData.currentPassword ||
            !formData.newPassword ||
            !formData.confirmPassword
        ) {
            setError("Please fill in all fields.");
            return;
        }

        if (formData.newPassword.length < 6) {
            setError("New password must be at least 6 characters.");
            return;
        }

        if (formData.newPassword !== formData.confirmPassword) {
            setError("New password and confirm password do not match.");
            return;
        }

        if (formData.currentPassword === formData.newPassword) {
            setError("New password must be different from current password.");
            return;
        }

        try {
            setLoading(true);

            const res = await axios.post("/api/user/change-password", {
                currentPassword: formData.currentPassword,
                newPassword: formData.newPassword,
            });

            if (res.data?.success) {
                toast.success(res.data?.message || "Password changed successfully.");
                setFormData({
                    currentPassword: "",
                    newPassword: "",
                    confirmPassword: "",
                });
            } else {
                setError(res.data?.message || "Failed to change password.");
            }
        } catch (err: unknown) {
            if (axios.isAxiosError(err)) {
                setError(
                    err.response?.data?.message ||
                        "Something went wrong. Please try again."
                );
            } else {
                setError("Something went wrong. Please try again.");
            }
        } finally {
            setLoading(false);
        }
    };

    const passwordFields = [
        {
            name: "currentPassword" as const,
            label: "Current Password",
            placeholder: "Enter current password",
            visibility: "current" as const,
        },
        {
            name: "newPassword" as const,
            label: "New Password",
            placeholder: "Enter new password",
            visibility: "new" as const,
        },
        {
            name: "confirmPassword" as const,
            label: "Confirm New Password",
            placeholder: "Confirm new password",
            visibility: "confirm" as const,
        },
    ];

    return (
        <div className="w-full max-w-xl rounded-2xl  bg-card p-5 sm:p-">
            <div className="mb-6 flex items-center gap-3">
                <div>
                    <h2 className="text-lg font-semibold">
                        Update Password
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        Update your account password.
                    </p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
                {passwordFields.map((field) => (
                    <div key={field.name} className="space-y-2">
                        <Label htmlFor={field.name}>
                            {field.label}
                        </Label>

                        <div className="relative">
                            <Input
                                id={field.name}
                                name={field.name}
                                type={
                                    showPasswords[field.visibility]
                                        ? "text"
                                        : "password"
                                }
                                placeholder={field.placeholder}
                                value={formData[field.name]}
                                onChange={handleChange}
                                className="h-11 pr-11"
                                autoComplete={
                                    field.name === "currentPassword"
                                        ? "current-password"
                                        : "new-password"
                                }
                            />

                            <button
                                type="button"
                                onClick={() =>
                                    toggleVisibility(field.visibility)
                                }
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                aria-label={
                                    showPasswords[field.visibility]
                                        ? "Hide password"
                                        : "Show password"
                                }
                            >
                                {showPasswords[field.visibility] ? (
                                    <EyeOff className="h-4 w-4" />
                                ) : (
                                    <Eye className="h-4 w-4" />
                                )}
                            </button>
                        </div>
                    </div>
                ))}

                {error && (
                    <p className="text-sm font-medium text-destructive">
                        {error}
                    </p>
                )}

                <Button
                    type="submit"
                    disabled={loading}
                    className="h-11 w-full bg-green-700 text-white hover:bg-green-800"
                >
                    {loading ? "Updating..." : "Update Password"}
                </Button>
            </form>
        </div>
    );
}
