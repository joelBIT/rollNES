import { useEffect, useMemo, useState, type FormEvent, type ReactElement } from "react";
import { Link, useNavigate } from "react-router";
import { useGames } from "../../hooks/useGames";
import { createGameRoomRequest, getGameRoomsRequest } from "../../requests";
import { getErrorMessage, reportError } from "../../errors";
import { URL_ROOMS_PAGE } from "../../utils";
import type { GameRoom } from "../../types/types";

import "./Rooms.css";

const REFRESH_INTERVAL = 5000;      // Milliseconds between updates of the list of rooms

/**
 * Lists the rooms that are open, and opens new ones.
 */
export default function LobbyPage(): ReactElement {
    const { games, loadStatus } = useGames();
    const [rooms, setRooms] = useState<GameRoom[] | null>(null);
    const [gameId, setGameId] = useState<string>("");
    const [creating, setCreating] = useState<boolean>(false);
    const [listError, setListError] = useState<string>("");
    const [createError, setCreateError] = useState<string>("");
    const navigate = useNavigate();
    const twoPlayerGames = useMemo(() => games.filter(game => game.players > 1), [games]);
    const titles = useMemo(() => new Map(games.map(game => [game.id, game.title])), [games]);

    useEffect(() => {
        let cancelled = false;

        function load(): void {
            getGameRoomsRequest()
                .then(result => { if (!cancelled) { setRooms(result); setListError(""); } })
                .catch(error => {
                    reportError(error);
                    if (!cancelled) setListError(getErrorMessage(error, "Could not load the rooms"));
                });
        }

        load();
        const timer = window.setInterval(load, REFRESH_INTERVAL);

        return () => {
            cancelled = true;
            clearInterval(timer);
        };
    }, []);

    async function createRoom(event: FormEvent): Promise<void> {
        event.preventDefault();
        setCreating(true);
        setCreateError("");

        try {
            navigate(`${URL_ROOMS_PAGE}/${await createGameRoomRequest(Number(gameId))}`);
        } catch (error) {
            reportError(error);
            setCreateError(getErrorMessage(error, "Could not create the room"));
            setCreating(false);
        }
    }

    return (
        <main className="rooms-page">
            <h1 className="rooms-title"> Game rooms </h1>
            <p> Play together: you run the game as player 1, and another player joins your room as player 2. </p>

            <form className="rooms-create" onSubmit={createRoom}>
                <label>
                    Game
                    <select 
                        id="game-select"
                        value={gameId} 
                        onChange={(event) => setGameId(event.target.value)} 
                        required
                    >
                        <optgroup className="game-select__options">
                            <option value=""> {loadStatus === "loading" ? "Loading games..." : "Choose a game"} </option>
                            {twoPlayerGames.map(game => <option key={game.id} value={game.id}>{game.title}</option>)}
                        </optgroup>
                    </select>
                </label>
                <button type="submit" className="retro-button" disabled={creating || !gameId}> Create room </button>
            </form>
            {createError && <p className="message-failure" role="alert">{createError}</p>}

            <h2> Open rooms </h2>
            {listError && <p className="message-failure" role="alert">{listError}</p>}
            {!listError && rooms === null && <p> Loading rooms... </p>}
            {!listError && rooms?.length === 0 && <p> No one has a room open right now. </p>}

            <ul className="rooms-list">
                {rooms?.map(room => (
                    <li key={room.id}>
                        <span>
                            <b>{titles.get(room.game_id) ?? "A game"}</b>
                            {room.is_mine ? " · your room" : ` · hosted by ${room.host_name}`}
                        </span>
                        {room.is_full && !room.is_mine
                            ? <span> Full </span>
                            : <Link className="retro-button" to={`${URL_ROOMS_PAGE}/${room.id}`}> {room.is_mine ? "Return" : "Join"} </Link>}
                    </li>
                ))}
            </ul>
        </main>
    );
}
