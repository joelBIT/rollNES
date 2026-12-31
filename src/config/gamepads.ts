import type { ButtonId, Controllers, GameController, PadBindings, PlayerNumber } from "../types/types";
import { readItem } from "./storage";

export const PLAYERS: PlayerNumber[] = [1, 2];
export const BUTTON_IDS: ButtonId[] = ["a", "b", "select", "start", "up", "down", "left", "right"];

export const BUTTON_LABELS: Record<ButtonId, string> = {
    a: "A", b: "B", select: "Select", start: "Start", up: "Up", down: "Down", left: "Left", right: "Right"
};

export const gamepad1: GameController = {      // Default controller 1 settings
    a: "KeyZ", b: "KeyX", start: "KeyS", select: "KeyA",
    up: "ArrowUp", down: "ArrowDown", left: "ArrowLeft", right: "ArrowRight"
};

export const gamepad2: GameController = {      // Default controller 2 settings
    a: "KeyG", b: "KeyF", start: "KeyT", select: "KeyR",
    up: "KeyU", down: "KeyJ", left: "KeyH", right: "KeyK"
};

/** The emulator's own names for the buttons. Player 2's buttons get a "2" suffix. This is the only place that suffix exists. */
export const EMULATOR_BUTTON_NAMES: Record<ButtonId, string> = {
    a: "A", b: "B", select: "Select", start: "Start",
    up: "ArrowUp", down: "ArrowDown", left: "ArrowLeft", right: "ArrowRight"
};
export const EMULATOR_BUTTON_ORDER: ButtonId[] = ["a", "b", "down", "left", "right", "select", "start", "up"];

/** Either of the lower and right face buttons is A, and either of the left and upper ones B. */
export const DEFAULT_PAD_BINDINGS: PadBindings = {
    a: [0, 1], b: [2, 3], select: [8], start: [9], up: [12], down: [13], left: [14], right: [15]
};

const PAD_BUTTON_NAMES = [
    "Bottom", "Right", "Left", "Top", "L1", "R1", "L2", "R2", "Select", "Start", "L3", "R3",
    "D-pad up", "D-pad down", "D-pad left", "D-pad right", "Home"
];

export function describePadButtons(indexes: number[]): string {
    return indexes.map(index => PAD_BUTTON_NAMES[index] ?? `Button ${index}`).join(", ") || "None";
}

export function loadPadBindings(): Record<PlayerNumber, PadBindings> {
    const stored = readItem("gamepads");

    return { 1: normalizePad(stored?.player1), 2: normalizePad(stored?.player2) };
}

function normalizePad(stored: unknown): PadBindings {
    const bindings: PadBindings = { ...DEFAULT_PAD_BINDINGS };

    if (typeof stored !== "object" || stored === null) {
        return bindings;
    }

    for (const id of BUTTON_IDS) {
        const indexes: unknown = (stored as Record<string, unknown>)[id];

        if (Array.isArray(indexes) && indexes.every(Number.isInteger)) {
            bindings[id] = indexes as number[];
        }
    }

    return bindings;
}

export function loadControllers(): Controllers {
    const stored = readItem("controllers");         // null when storage is unavailable, nothing is saved, or the data is corrupted

    return { 1: normalize(stored?.player1, gamepad1), 2: normalize(stored?.player2, gamepad2) };
}

/**
 * Builds a controller from stored data, falling back to the defaults for anything missing or invalid.
 * Also reads the old storage format, where each button was stored as { name, value }.
 */
function normalize(stored: unknown, defaults: GameController): GameController {
    const controller: GameController = { ...defaults };

    if (typeof stored !== "object" || stored === null) {
        return controller;
    }

    for (const id of BUTTON_IDS) {
        const entry: unknown = (stored as Record<string, unknown>)[id];
        const code: unknown = typeof entry === "string" ? entry : (entry as { value?: unknown } | null)?.value;

        if (typeof code === "string" && code.length > 0) {
            controller[id] = code;
        }
    }

    return controller;
}