
"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

const getSnapshot = () =>
    new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "Asia/Dhaka",
    }).format(new Date());

const getServerSnapshot = () => "";

export default function CurrentDate() {
    const date = useSyncExternalStore(
        subscribe,
        getSnapshot,
        getServerSnapshot
    );

    return <>{date || "Loading date..."}</>;
}
