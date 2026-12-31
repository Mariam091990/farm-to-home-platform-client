
"use client";
import Link from "next/link";
import { useState } from "react";
import {
    Bot,
    Send,
    Sprout,
    User,
    RotateCcw,
    LoaderCircle,
    ArrowLeft
} from "lucide-react";

interface RecommendedBatch {
    _id: string;
    title: string;
    cropName: string;
    district: string;
    image: string;
    pricePerKg: number;
    availableKg: number;
    minOrderKg: number;
    harvestDate: string;
}


interface Message {
    role: "user" | "assistant";
    content: string;
    batches?: RecommendedBatch[];
}

const suggestions = [
    "I need 10 kg of fresh mango in Dhaka.",
    "Which vegetable batches are available?",
    "Suggest produce within ৳3,000.",
    "How can I store fresh potatoes?",
];

export default function AIAssistantPage() {
    const [messages, setMessages] = useState<Message[]>([
        {
            role: "assistant",
            content:
                "আসসালামু আলাইকুম! Welcome to KrishiHaat Harvest Assistant. 🌱 Tell me what fresh produce you need, your preferred location, quantity or budget. I'll help you find suitable harvest batches.",
        },
    ]);

    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const sendMessage = async (text?: string) => {
        const message = (text ?? input).trim();

        if (!message || loading) return;

        const updatedMessages: Message[] = [
            ...messages,
            { role: "user", content: message },
        ];

        setMessages(updatedMessages);
        setInput("");
        setError("");
        setLoading(true);

        try {
            const response = await fetch("/api/ai/chat", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ message }),
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Unable to get an AI response."
                );
            }

            setMessages((previous) => [
                ...previous,
                {
                    role: "assistant",
                    content: result.message,
                    batches: result.batches ?? [],
                },
            ]);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Something went wrong. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const startNewChat = () => {
        setMessages([
            {
                role: "assistant",
                content:
                    "Hello! Welcome back to KrishiHaat. What fresh produce are you looking for today?",
            },
        ]);
        setInput("");
        setError("");
    };

    return (
        <main className="min-h-screen bg-[#f7f8f3]">
            <section className="mx-auto max-w-6xl px-4 py-10 md:px-6">
                {/* Heading */}
                <div className="mb-8">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 mb-6 text-sm font-medium text-green-700 hover:text-green-900 transition-colors"
                    >
                        <ArrowLeft size={18} />
                        Back to Home
                    </Link>
                    <p className="mb-2 text-sm font-semibold text-green-700">
                        YOUR FARM-TO-HOME HELPER
                    </p>

                    <h1 className="text-3xl font-bold text-gray-900 md:text-4xl">
                        AI Harvest Assistant
                    </h1>

                    <p className="mt-3 max-w-2xl text-gray-600">
                        Tell us what you need. Our AI assistant helps you
                        discover available harvest batches based on your
                        quantity, location and budget.
                    </p>
                </div>

                <div className="grid gap-6 lg:grid-cols-[1fr_290px]">
                    {/* Chat area */}
                    <section className="flex min-h-155 flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                        {/* Chat header */}
                        <div className="flex items-center justify-between border-b p-5">
                            <div className="flex items-center gap-3">
                                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-green-100 text-green-700">
                                    <Bot size={24} />
                                </div>

                                <div>
                                    <h2 className="font-semibold text-gray-900">
                                        Harvest Assistant
                                    </h2>
                                    <p className="text-xs text-gray-500">
                                        KrishiHaat AI Assistant
                                    </p>
                                </div>
                            </div>

                            <button
                                onClick={startNewChat}
                                disabled={loading}
                                className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                            >
                                <RotateCcw size={15} />
                                New Chat
                            </button>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 space-y-5 overflow-y-auto p-5">
                            {messages.map((message, index) => (
                                <div
                                    key={index}
                                    className={`flex gap-3 ${message.role === "user"
                                        ? "justify-end"
                                        : "justify-start"
                                        }`}
                                >
                                    {message.role === "assistant" && (
                                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-700">
                                            <Sprout size={19} />
                                        </div>
                                    )}

                                    {/* <div
                                        className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-7 ${message.role === "user"
                                            ? "rounded-br-sm bg-green-700 text-white"
                                            : "rounded-bl-sm bg-gray-100 text-gray-800"
                                            }`}
                                    >
                                        {message.content}
                                    </div> */}

<div className="max-w-[85%] min-w-0 space-y-3">
    <div
        className={`whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-7 ${
            message.role === "user"
                ? "rounded-br-sm bg-green-700 text-white"
                : "rounded-bl-sm bg-gray-100 text-gray-800"
        }`}
    >
        {message.content}
    </div>

    {message.role === "assistant" &&
        message.batches &&
        message.batches.length > 0 && (
            <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-800">
                    Available Harvest Batches
                </h3>

                {message.batches.map((batch) => (
                    <div
                        key={batch._id}
                        className="rounded-xl border border-gray-200 bg-white p-3"
                    >
                        <div className="flex gap-3">
                            <div className="min-w-0 flex-1">
                                <h4 className="font-semibold text-gray-900">
                                    {batch.title}
                                </h4>

                                <p className="text-xs text-gray-500">
                                    {batch.cropName} · {batch.district}
                                </p>

                                <p className="mt-2 text-sm text-gray-700">
                                    ৳{batch.pricePerKg}/kg
                                </p>

                                <p className="text-xs text-gray-500">
                                    Available: {batch.availableKg} kg
                                </p>

                                <p className="text-xs text-gray-500">
                                    Minimum order: {batch.minOrderKg} kg
                                </p>
                            </div>
                        </div>

                        <Link
                            href={`/batches/${batch._id}`}
                            className="mt-3 inline-flex items-center rounded-lg bg-green-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-green-800"
                        >
                            View Batch Details →
                        </Link>
                    </div>
                ))}
            </div>
        )}
</div>

                                    {message.role === "user" && (
                                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-200 text-gray-700">
                                            <User size={18} />
                                        </div>
                                    )}
                                </div>
                            ))}

                            {loading && (
                                <div className="flex items-center gap-3">
                                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-green-100 text-green-700">
                                        <Bot size={19} />
                                    </div>

                                    <div className="flex items-center gap-2 rounded-2xl bg-gray-100 px-4 py-3 text-sm text-gray-600">
                                        <LoaderCircle
                                            size={16}
                                            className="animate-spin"
                                        />
                                        Finding suitable harvest batches...
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Error message */}
                        {error && (
                            <div
                                role="alert"
                                className="mx-5 mb-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                            >
                                {error}
                            </div>
                        )}

                        {/* Input */}
                        <form
                            onSubmit={(event) => {
                                event.preventDefault();
                                void sendMessage();
                            }}
                            className="border-t p-4"
                        >
                            <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 p-2 focus-within:border-green-600">
                                <input
                                    value={input}
                                    onChange={(event) =>
                                        setInput(event.target.value)
                                    }
                                    placeholder="Ask about fresh harvest batches..."
                                    disabled={loading}
                                    className="min-w-0 flex-1 bg-transparent px-2 py-2 text-sm outline-none disabled:opacity-50"
                                />

                                <button
                                    type="submit"
                                    disabled={!input.trim() || loading}
                                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-green-700 text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-40"
                                    aria-label="Send message"
                                >
                                    <Send size={18} />
                                </button>
                            </div>

                            <p className="mt-2 text-center text-xs text-gray-400">
                                AI responses may contain mistakes. Verify
                                batch availability before ordering.
                            </p>
                        </form>
                    </section>

                    {/* Suggestions */}
                    <aside className="h-fit rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                        <h2 className="mb-4 font-semibold text-gray-900">
                            Try asking
                        </h2>

                        <div className="space-y-3">
                            {suggestions.map((suggestion) => (
                                <button
                                    key={suggestion}
                                    disabled={loading}
                                    onClick={() =>
                                        void sendMessage(suggestion)
                                    }
                                    className="w-full rounded-xl bg-gray-50 p-3 text-left text-sm text-gray-700 transition hover:bg-green-50 hover:text-green-800 disabled:opacity-50"
                                >
                                    {suggestion}
                                </button>
                            ))}
                        </div>

                        <div className="mt-6 rounded-xl bg-green-50 p-4">
                            <Sprout
                                size={24}
                                className="mb-2 text-green-700"
                            />
                            <h3 className="font-semibold text-green-900">
                                Fresh from farmers
                            </h3>
                            <p className="mt-1 text-xs leading-5 text-green-800">
                                Discover available harvest batches and
                                connect directly with local producers.
                            </p>
                        </div>
                    </aside>
                </div>
            </section>
        </main>
    );
}
