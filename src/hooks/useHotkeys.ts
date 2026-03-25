import { useEffect } from "react";

export function useHotkeys(targetKey: string, callback: () => void, ctrlKey = true) {
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (
                (ctrlKey ? event.ctrlKey || event.metaKey : true) &&
                event.key.toLowerCase() === targetKey.toLowerCase()
            ) {
                event.preventDefault();
                callback();
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [targetKey, callback, ctrlKey]);
}
