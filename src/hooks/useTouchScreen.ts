import { useEffect, useState } from "react";

/**
 * @returns     true if the device is mainly used by touch, or once the screen has been touched (a tablet with a
 *              trackpad, or a touch laptop).
 */
export function useTouchScreen(): boolean {
    const [touch, setTouch] = useState<boolean>(() => window.matchMedia("(pointer: coarse)").matches);

    useEffect(() => {
        function onPointerDown(event: PointerEvent): void {
            if (event.pointerType === "touch") {
                setTouch(true);
            }
        }

        document.addEventListener("pointerdown", onPointerDown, true);
        return () => document.removeEventListener("pointerdown", onPointerDown, true);
    }, []);

    return touch;
}
