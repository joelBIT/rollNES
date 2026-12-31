import { useEffect, useRef, useState, type PointerEvent, type ReactElement } from "react";
import { BUTTON_BITS } from "../../lib/gamepadInput";
import { BUTTON_LABELS } from "../../config/gamepads";
import type { ButtonId } from "../../types/types";

import "./TouchControls.css";

const DEAD_ZONE = 0.2;          // Part of the D-pad's radius around its center that presses nothing
const DIAGONAL = 0.41;          // tan(22.5°), which gives each of the eight directions an equal slice

/** The directions under a finger. It may be outside the D-pad, as a thumb tends to drift while held. */
function directions(pad: Element, x: number, y: number): number {
    const rect = pad.getBoundingClientRect();
    const dx = (x - rect.left) / rect.width * 2 - 1;       // -1 to 1 within the D-pad
    const dy = (y - rect.top) / rect.height * 2 - 1;

    if (Math.hypot(dx, dy) < DEAD_ZONE) {
        return 0;
    }

    let bits = 0;
    if (Math.abs(dx) > Math.abs(dy) * DIAGONAL) {
        bits |= dx < 0 ? BUTTON_BITS.left : BUTTON_BITS.right;
    }
    if (Math.abs(dy) > Math.abs(dx) * DIAGONAL) {
        bits |= dy < 0 ? BUTTON_BITS.up : BUTTON_BITS.down;
    }

    return bits;
}

/** The button of the group under a finger, so that it can slide from one to another */
function buttonAt(group: Element, x: number, y: number): number {
    const button = document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-button]");

    return button && group.contains(button) ? BUTTON_BITS[button.dataset.button as ButtonId] : 0;
}

/**
 * On-screen controller for player 1. Every finger is followed on its own, so several buttons can be held at once.
 *
 * @param onChange      called with all buttons now held, with the bits of BUTTON_BITS
 */
export function TouchControls({onChange}: {onChange: (buttons: number) => void}): ReactElement {
    const fingers = useRef(new Map<number, number>());      // Buttons held by each pointer
    const [held, setHeld] = useState<number>(0);            // For showing what is pressed

    function report(): void {
        const buttons = Array.from(fingers.current.values()).reduce((all, bits) => all | bits, 0);
        setHeld(buttons);
        onChange(buttons);
    }

    // No release is sent for a finger that is down when the page loses focus
    useEffect(() => {
        function releaseAll(): void {
            fingers.current.clear();
            setHeld(0);
            onChange(0);
        }

        window.addEventListener("blur", releaseAll);
        document.addEventListener("visibilitychange", releaseAll);
        return () => {
            window.removeEventListener("blur", releaseAll);
            document.removeEventListener("visibilitychange", releaseAll);
            releaseAll();
        };
    }, [onChange]);

    function handlers(read: (group: Element, x: number, y: number) => number) {
        function press(event: PointerEvent<HTMLDivElement>): void {
            fingers.current.set(event.pointerId, read(event.currentTarget, event.clientX, event.clientY));
            report();
        }

        function release(event: PointerEvent<HTMLDivElement>): void {
            if (fingers.current.delete(event.pointerId)) {
                report();
            }
        }

        return {
            onPointerDown(event: PointerEvent<HTMLDivElement>): void {
                event.preventDefault();
                event.currentTarget.setPointerCapture(event.pointerId);     // Follow the finger outside the group
                press(event);
            },
            onPointerMove(event: PointerEvent<HTMLDivElement>): void {
                if (fingers.current.has(event.pointerId)) {
                    press(event);
                }
            },
            onPointerUp: release,
            onPointerCancel: release,
            onLostPointerCapture: release,
            onContextMenu: (event: { preventDefault: () => void }) => event.preventDefault()     // Long press
        };
    }

    function button(id: ButtonId, className: string): ReactElement {
        const pressed = (held & BUTTON_BITS[id]) !== 0;

        return (
            <div className="touch-button-wrap">
                <div className={`${className}${pressed ? " pressed" : ""}`} data-button={id}></div>
                <span className="touch-label">{BUTTON_LABELS[id]}</span>
            </div>
        );
    }

    function arm(id: ButtonId): ReactElement {
        return <div className={`touch-dpad__arm touch-dpad__${id}${(held & BUTTON_BITS[id]) !== 0 ? " pressed" : ""}`}></div>;
    }

    return (
        <>
            <div className="touch-controls touch-dpad" aria-label="Directional pad" {...handlers(directions)}>
                {arm("up")}
                {arm("left")}
                {arm("right")}
                {arm("down")}
            </div>

            <div className="touch-controls touch-system" {...handlers(buttonAt)}>
                {button("select", "touch-pill")}
                {button("start", "touch-pill")}
            </div>

            <div className="touch-controls touch-actions" {...handlers(buttonAt)}>
                {button("b", "touch-round")}
                {button("a", "touch-round")}
            </div>
        </>
    );
}
