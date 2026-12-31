import { createContext, type ReactElement, type ReactNode, useState } from "react";
import type { BindingOwner, Button, ButtonId, Controllers, GameController, PadBindings, PlayerNumber } from "../types/types";
import { BUTTON_IDS, EMULATOR_BUTTON_NAMES, EMULATOR_BUTTON_ORDER, DEFAULT_PAD_BINDINGS, gamepad1, gamepad2, loadControllers, loadPadBindings, PLAYERS } from "../config/gamepads";
import { removeItem, writeItem } from "../config/storage";

export interface GameControllerContextProvider {
    player1: GameController;
    player2: GameController;
    padBindings: Record<PlayerNumber, PadBindings>;
    updatePadBinding: (player: PlayerNumber, button: ButtonId, index: number) => void;
    updateBinding: (player: PlayerNumber, button: ButtonId, code: string) => void;
    findBindingConflict: (player: PlayerNumber, button: ButtonId, code: string) => BindingOwner | null;
    getControllersConfiguration: () => Button[];
    resetConfiguration: () => void;
}

export const GameControllerContext = createContext<GameControllerContextProvider | undefined>(undefined);

/**
 * Keeps the keyboard and gamepad bindings of both players, and stores them.
 */
export function GameControllerProvider({ children }: { children: ReactNode }): ReactElement {
    const [controllers, setControllers] = useState<Controllers>(loadControllers);
    const [padBindings, setPadBindings] = useState(loadPadBindings);

    /**
     * Returns the button (of either player) that already uses the supplied key code, or null if the key is free.
     * The button being edited is ignored.
     */
    function findBindingConflict(player: PlayerNumber, button: ButtonId, code: string): BindingOwner | null {
        for (const owner of PLAYERS) {
            for (const id of BUTTON_IDS) {
                if (controllers[owner][id] === code && !(owner === player && id === button)) {
                    return { player: owner, button: id };
                }
            }
        }

        return null;
    }

    /**
     * Change the key bound to one button of one player. State is replaced, never mutated, so the defaults stay untouched.
     */
    function updateBinding(player: PlayerNumber, button: ButtonId, code: string): void {
        if (findBindingConflict(player, button, code)) {
            return;
        }

        const next: Controllers = { ...controllers, [player]: { ...controllers[player], [button]: code } };
        setControllers(next);
        writeItem("controllers", { player1: next[1], player2: next[2] });
    }

    /**
     * Binds a gamepad button to one button of one player, and takes it from that player's other buttons.
     */
    function updatePadBinding(player: PlayerNumber, button: ButtonId, index: number): void {
        const bindings: PadBindings = { ...padBindings[player] };

        for (const id of BUTTON_IDS) {
            bindings[id] = bindings[id].filter(other => other !== index);
        }

        bindings[button] = [index];

        const next = { ...padBindings, [player]: bindings };
        setPadBindings(next);
        writeItem("gamepads", { player1: next[1], player2: next[2] });
    }

    function resetConfiguration(): void {
        setPadBindings({ 1: DEFAULT_PAD_BINDINGS, 2: DEFAULT_PAD_BINDINGS });
        removeItem("gamepads");
        setControllers({ 1: gamepad1, 2: gamepad2 });
        removeItem("controllers");
    }

    /**
     * The configuration in the format the emulator expects: one { button, value } entry per button, with player 2's names suffixed by "2".
     */
    function getControllersConfiguration(): Button[] {
        return PLAYERS.flatMap((player: PlayerNumber) =>
            EMULATOR_BUTTON_ORDER.map((id: ButtonId) => ({
                button: EMULATOR_BUTTON_NAMES[id] + (player === 2 ? "2" : ""),
                value: controllers[player][id]
            }))
        );
    }

    return (
        <GameControllerContext.Provider value={{ 
            player1: controllers[1], player2: controllers[2], padBindings, updatePadBinding, updateBinding, findBindingConflict, getControllersConfiguration, resetConfiguration 
        }}>
            { children }
        </GameControllerContext.Provider>
    );
}