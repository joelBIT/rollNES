import type { ButtonId, PadBindings } from "../types/types";

/** The bit of the emulated controller's status word for each of its buttons */
export const BUTTON_BITS: Record<ButtonId, number> = {
    a: 0x80, b: 0x40, select: 0x20, start: 0x10, up: 0x08, down: 0x04, left: 0x02, right: 0x01
};

const STICK_THRESHOLD = 0.5;        // How far the left stick has to be pushed to count as a direction

/**
 * Returns the emulated controller buttons the gamepad holds down. The left stick is always the D-pad.
 */
export function gamepadButtons(pad: Gamepad, bindings: PadBindings): number {
    let buttons = 0;

    for (const [id, indexes] of Object.entries(bindings) as [ButtonId, number[]][]) {
        if (indexes.some(index => pad.buttons[index]?.pressed)) {
            buttons |= BUTTON_BITS[id];
        }
    }

    const [x = 0, y = 0] = pad.axes;
    if (x <= -STICK_THRESHOLD) {
        buttons |= BUTTON_BITS.left;
    } else if (x >= STICK_THRESHOLD) {
        buttons |= BUTTON_BITS.right;
    }
    if (y <= -STICK_THRESHOLD) {
        buttons |= BUTTON_BITS.up;
    } else if (y >= STICK_THRESHOLD) {
        buttons |= BUTTON_BITS.down;
    }

    return buttons;
}

/**
 * The browser sends no events for gamepad buttons, so the gamepads are read before each screen refresh while there is one.
 *
 * @param onRead    called with the connected gamepads on every read, and once more when the last one is unplugged
 * @returns         a function that stops the reading
 */
export function watchGamepads(onRead: (pads: Gamepad[]) => void): () => void {
    let frame: number | null = null;

    function read(): boolean {
        const pads = Array.from(navigator.getGamepads?.() ?? []).filter((pad): pad is Gamepad => pad?.connected === true);
        onRead(pads);
        return pads.length > 0;
    }

    function poll(): void {
        frame = read() ? requestAnimationFrame(poll) : null;
    }

    function onConnected(): void {
        if (frame === null) {
            poll();
        }
    }

    window.addEventListener("gamepadconnected", onConnected);
    window.addEventListener("gamepaddisconnected", read);      // Releases what it was holding
    poll();         // A gamepad may have been connected before we started listening

    return () => {
        window.removeEventListener("gamepadconnected", onConnected);
        window.removeEventListener("gamepaddisconnected", read);
        if (frame !== null) {
            cancelAnimationFrame(frame);
        }
    };
}
