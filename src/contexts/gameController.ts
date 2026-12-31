import { createContext } from "react";
import type { BindingOwner, Button, ButtonId, GameController, PadBindings, PlayerNumber } from "../types/types";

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
