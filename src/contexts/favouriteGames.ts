import { createContext } from "react";
import type { Game } from "../types/types";

export interface FavouriteGamesContextProvider {
    favourites: Game[];
    isFavourite: (game_id: number) => boolean;
    addFavourite: (game: Game) => void;
    removeFavouriteById: (id: number) => void;
}

export const FavouriteGamesContext = createContext<FavouriteGamesContextProvider | undefined>(undefined);
