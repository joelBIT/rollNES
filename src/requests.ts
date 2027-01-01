import type { User } from "@supabase/supabase-js";
import { supabase } from "./lib/supabase";
import { RequestError } from "./errors";
import { getSearchWords } from "./utils";
import type { AuthenticationRequest, CreateReview, Game, GameRoom, RoomRole, RegisterRequest, RegistrationResult, RetroUser, Review } from "./types/types";
import type { Tables, TablesInsert } from "./types/database.types";

const GAMES_TABLE = "games";
const NEWSLETTER_TABLE = "newsletter";
const REVIEW_TABLE = "reviews";
const CONTACT_MESSAGES_TABLE = "contact_messages";

const REVIEW_COLUMNS = "id, game_id, reviewer_name, date, heading, rating, review, reviewer_id";

const GAME_WITH_REVIEWS = `
    id, title, publisher, developer, category, players, cover, release_date, description,
    reviews ( ${REVIEW_COLUMNS} )
`;

type CatalogReview = Pick<Tables<{ schema: "catalog" }, "reviews">, "id" | "game_id" | "reviewer_name" | "date" | "heading" | "rating" | "review" | "reviewer_id">;

type CatalogGame = Pick<Tables<{ schema: "catalog" }, "games">, "id" | "title" | "publisher" | "developer" | "category" | "players" | "cover" | "release_date" | "description"> & {
    reviews: CatalogReview[]
};

/**
 * Log the error and throw a new one with a message that is safe to show to the user.
 */
function throwIfError(error: unknown, message: string): void {
    if (error) {
        throw new RequestError(message, error);
    }
}

function toRetroUser(user: User): RetroUser {
    return {
        id: user.id,
        email: user.email ?? "",
        first_name: user.user_metadata?.first_name ?? "",
        last_name: user.user_metadata?.last_name ?? ""
    };
}




/**
 * Games and reviews live in the "catalog" schema, which is shared with the 8-bit Catalog app.
 */
function catalog() {
    return supabase.schema("catalog");
}

function selectPlayableGames() {
    return catalog().from(GAMES_TABLE).select(GAME_WITH_REVIEWS).eq("rom", true);
}

/** The catalog's types allow empty columns, the app doesn't. */
function toReview(review: CatalogReview): Review {
    return {
        ...review,
        reviewer_name: review.reviewer_name ?? "Anonymous",
        date: review.date ?? "",
        rating: review.rating ?? 0
    };
}

function toGame(game: CatalogGame): Game {
    return {
        id: game.id,
        title: game.title ?? "",
        publisher: game.publisher ?? "",
        developer: game.developer ?? "",
        category: game.category ?? "",
        players: game.players ?? 1,
        cover: game.cover ?? "",
        release_date: game.release_date ?? "",
        description: game.description,
        reviews: game.reviews.map(toReview)
    };
}




/*****************
 * AUTHORIZATION *
 *****************/

/**
 * Send a POST request to the registration endpoint.
 */
export async function registrationRequest(body: RegisterRequest): Promise<RegistrationResult> {
    const { data, error } = await supabase.auth.signUp({
        email: body.email,
        password: body.password,
        options: { data: { first_name: body.firstName, last_name: body.lastName } },
    });
    throwIfError(error, "Registration failed");

    return {
        user: { id: data.user?.id ?? "", email: body.email, first_name: body.firstName, last_name: body.lastName },
        hasSession: data.session !== null
    };
}

/**
 * Send a POST request to the login endpoint.
 */
export async function loginRequest(body: AuthenticationRequest): Promise<void> {
    const { error } = await supabase.auth.signInWithPassword({ email: body.email, password: body.password });
    throwIfError(error, "Login failed");
}

/**
 * Send a request to delete the user session.
 */
export async function logoutRequest(): Promise<void> {
    const { error } = await supabase.auth.signOut();
    throwIfError(error, "Logout failed");
}






/*********
 * GAMES *
 *********/

/**
 * Send a GET request and retrieve all playable games. Throws if the request fails.
 */
export async function getAllGamesRequest(): Promise<Game[]> {
    const { data, error } = await selectPlayableGames().order("title");
    throwIfError(error, "Failed to fetch games");

    return (data ?? []).map(toGame);
}

/**
 * Send a GET request and retrieve a specific playable game by ID. Returns null if there is no such game, and throws if the request fails.
 */
export async function getGameByIdRequest(id: number): Promise<Game | null> {
    const { data, error } = await selectPlayableGames().eq("id", id).maybeSingle();
    throwIfError(error, `Failed to fetch game with id ${id}`);

    return data ? toGame(data) : null;
}

/**
 * Send a GET request and retrieve the playable games with the supplied IDs. Throws if the request fails.
 */
export async function getGamesByIdsRequest(ids: number[]): Promise<Game[]> {
    if (ids.length === 0) {
        return [];
    }

    const { data, error } = await selectPlayableGames().in("id", ids);
    throwIfError(error, "Failed to fetch games");

    return (data ?? []).map(toGame);
}






/**********
 * SEARCH *
 **********/

/**
 * Retrieve at most three playable games that have all the words of the search term in their title, as the title filter
 * of the Games page does. Throws if the request fails.
 */
export async function getThreeMatchingGamesRequest(term: string): Promise<Game[]> {
    let query = selectPlayableGames();
    for (const word of getSearchWords(term)) {
        // A regular expression, as the API always reads * as a wildcard in ilike. Escaped, the word is matched as typed
        query = query.filter("title", "imatch", word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    }

    const { data, error } = await query.limit(3);
    throwIfError(error, "Failed to search games");

    return (data ?? []).map(toGame);
}






/**************
 * NEWSLETTER *
 **************/

/**
 * Function for subsribing to the newsletter.
 */
export async function subscribeToNewsletterRequest(email: string): Promise<void> {
    const { error } = await supabase.from(NEWSLETTER_TABLE).insert({ email });

    if (error) {
        if (error.code === "23505" && error.details?.includes("email")) {
            throw new RequestError(`The email ${email} has already subscribed`, error);
        }

        throw new RequestError("Failed to subscribe", error);
    }
}






/***********
 * REVIEWS *
 ***********/

/**
 * Send a POST request to create a review. The backend decides who the reviewer is, and limits how fast reviews can be posted.
 */
export async function createReviewRequest(review: CreateReview): Promise<void> {
    const { error } = await catalog().from(REVIEW_TABLE).insert(review);

    if (error?.message === "rate_limited") {
        throw new RequestError("You are posting reviews too quickly. Please try again later.", error);
    }

    throwIfError(error, "Failed to create review");
}

/**
 * Send a GET request to retrieve all reviews for the game with the supplied game ID.
 */
export async function getReviewsByGameIdRequest(id: number): Promise<Review[]> {
    const { data, error } = await catalog().from(REVIEW_TABLE).select(REVIEW_COLUMNS).eq("game_id", id);
    throwIfError(error, "Failed to fetch reviews");
    return (data ?? []).map(toReview);
}

/**
 * Send a GET request to retrieve all reviews for the supplied user ID.
 */
export async function getReviewsByUserIdRequest(id: string): Promise<Review[]> {
    const { data, error } = await catalog().from(REVIEW_TABLE).select(REVIEW_COLUMNS).eq("reviewer_id", id);
    throwIfError(error, "Failed to fetch reviews");
    return (data ?? []).map(toReview);
}








/*********
 * USERS *
 *********/

/**
 * Retrieve the session user.
 */
export async function getSessionUserRequest(): Promise<RetroUser> {
    const { data } = await supabase.auth.getSession();
    if (data.session?.user) {
        return toRetroUser(data.session.user);
    }

    throw new RequestError("Could not find user");
}

/**
 * Store the names for the signed in user. The names live in the auth user's metadata, and a database trigger
 * mirrors them to the profiles table. Throws if there is no session or the update fails.
 */
export async function updateProfileInformationRequest(first_name: string, last_name: string): Promise<void> {
    const { error } = await supabase.auth.updateUser({ data: { first_name, last_name } });
    throwIfError(error, "Failed to update profile");
}

/**
 * Get notified whenever the authentication state changes. The callback gets the signed in user, or null.
 * @returns     a function that stops the subscription
 */
export function subscribeToAuthChanges(callback: (user: RetroUser | null) => void): () => void {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
        callback(session?.user?.aud === "authenticated" ? toRetroUser(session.user) : null);
    });

    return () => data.subscription.unsubscribe();
}








/*******************
 * CONTACT MESSAGE *
 *******************/

/**
 * Store a message sent from the contact form.
 */
export async function sendContactMessageRequest(message: TablesInsert<"contact_messages">): Promise<void> {
    const { error } = await supabase.from(CONTACT_MESSAGES_TABLE).insert(message);
    throwIfError(error, "Could not send your message");
}






/**************
 * GAME ROOMS *
 **************/

const ROOM_ERRORS: Record<string, string> = {
    room_closed: "This room has been closed",
    room_full: "This room already has two players",
    no_such_game: "That game cannot be played by two",
    rate_limited: "You are creating rooms too quickly. Please try again later."
};

/**
 * Open a room for a game. A room the user already has is closed. Returns the ID of the new one.
 */
export async function createGameRoomRequest(gameId: number): Promise<string> {
    const { data, error } = await supabase.rpc("create_game_room", { p_game_id: gameId });

    if (error || !data) {
        throw new RequestError(ROOM_ERRORS[error?.message ?? ""] ?? "Could not create the room", error);
    }

    return data;
}

export async function getGameRoomsRequest(): Promise<GameRoom[]> {
    const { data, error } = await supabase.rpc("list_game_rooms");
    throwIfError(error, "Could not load the rooms");

    return data ?? [];
}

/**
 * Enter a room, as its host or, if the seat is free, as its guest.
 */
export async function joinGameRoomRequest(roomId: string): Promise<{ role: RoomRole, gameId: number }> {
    const { data, error } = await supabase.rpc("join_game_room", { p_room: roomId });
    const room = data?.[0];

    if (error || !room) {
        throw new RequestError(ROOM_ERRORS[error?.message ?? ""] ?? "Could not enter the room", error);
    }

    return { role: room.role === "host" ? "host" : "guest", gameId: room.game_id };
}

/**
 * Tell the backend that the user is still in the room. Returns false if the room is gone, or the user's seat in it.
 */
export async function keepGameRoomRequest(roomId: string): Promise<boolean> {
    const { data, error } = await supabase.rpc("keep_game_room", { p_room: roomId });
    throwIfError(error, "Lost contact with the room");

    return data === true;
}

export async function leaveGameRoomRequest(roomId: string): Promise<void> {
    const { error } = await supabase.rpc("leave_game_room", { p_room: roomId });
    throwIfError(error, "Could not leave the room");
}
