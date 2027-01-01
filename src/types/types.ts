import type { ReactNode } from "react";
import type { Tables } from "./database.types";

export type AuthenticationRequest = {
    email: string,
    password: string
}

export type RegisterRequest = AuthenticationRequest &  { firstName: string, lastName: string }

export type RegistrationResult = {
    user: RetroUser,
    hasSession: boolean        // false when email confirmation is required before the user can sign in
}

type CatalogGame = Tables<{ schema: "catalog" }, "games">;
type CatalogReview = Tables<{ schema: "catalog" }, "reviews">;

/** The catalog allows empty columns. The app doesn't, so requests.ts fills them in. */
type Filled<Row, Columns extends keyof Row> = { [Column in Columns]: NonNullable<Row[Column]> };

// Only the columns the app selects, kept in sync with the select strings in requests.ts
export type Review = Pick<CatalogReview, "id" | "game_id" | "heading" | "review" | "reviewer_id"> & Filled<CatalogReview, "reviewer_name" | "date" | "rating">;
export type CreateReview = Filled<CatalogReview, "game_id" | "heading" | "rating" | "review" | "reviewer_name">;
export type Game = Pick<CatalogGame, "id" | "description"> &
    Filled<CatalogGame, "title" | "publisher" | "developer" | "category" | "players" | "cover" | "release_date"> & {
        reviews: Review[]
    };

export type RetroUser = {       // User of this application
    id: string,
    email: string,
    last_name: string,
    first_name: string
}

export type FooterLink = {
    title: string,
    link: string
}

export type FrequentlyAskedQuestion = {
    question: string,
    answer: ReactNode
}

export type Filter = "category" | "players" | "publisher" | "developer" | "title";
export type FacetFilter = Exclude<Filter, "title">;     // The filter types shown as lists of values

export type AppliedFilter = {
    type: Filter,
    value: string
}

export type ButtonId = "a" | "b" | "select" | "start" | "up" | "down" | "left" | "right";
export type PlayerNumber = 1 | 2;

// The key code bound to each button of one player, e.g. { a: "KeyZ", up: "ArrowUp", ... }
export type GameController = Record<ButtonId, string>;

// The gamepad buttons (numbered as in the browser's standard layout) that press each button of one player.
export type PadBindings = Record<ButtonId, number[]>;

// The TV system to emulate. "Auto" goes by the ROM's header.
export type RegionChoice = "Auto" | "NTSC" | "PAL";

// The format the emulator worker expects for its configuration.
export type Button = {
    button: string,
    value: string
}

export type BindingOwner = { player: 1 | 2, button: keyof GameController };

export type Controllers = Record<PlayerNumber, GameController>;

export type SortOrder = "oldest" | "newest" | "name";

/** A room that two players play a game in, as listed in the lobby */
export interface GameRoom {
    id: string;
    game_id: number;
    host_name: string;
    is_full: boolean;
    is_mine: boolean;
}

export type RoomRole = "host" | "guest";

export type LoadStatus = "loading" | "ready" | "error";