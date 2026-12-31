import { createContext } from "react";
import type { AppliedFilter, Filter, FacetFilter, Game, LoadStatus } from "../types/types";

export interface GamesContextProvider {
    games: Game[];
    filteredGames: Game[];
    loadStatus: LoadStatus;
    appliedFilters: AppliedFilter[];
    addFilter: (type: Filter, value: string) => void;
    removeFilter: (type: Filter, value: string) => void;
    matchesFilter: (type: FacetFilter, value: string) => number;
    allFilterValues: (filter: FacetFilter) => string[];
    loadGames: () => void;
}

export const GamesContext = createContext<GamesContextProvider | undefined>(undefined);
