import { lazy, Suspense, useEffect, useState, type ReactElement } from "react";
import { Link, useParams } from "react-router";
import { RoomGuest } from "../../components/rooms/RoomGuest";
import { useGames } from "../../hooks/useGames";
import { joinGameRoomRequest, keepGameRoomRequest, leaveGameRoomRequest } from "../../requests";
import { getErrorMessage, reportError } from "../../errors";
import { URL_ROOMS_PAGE } from "../../utils";
import type { RoomRole } from "../../types/types";

import "./Rooms.css";

const Emulator = lazy(() => import("../../components/games/Emulator").then(module => ({ default: module.Emulator })));

const KEEP_INTERVAL = 15000;        // Milliseconds between telling the backend that the player is still there

// Leaving waits a moment, as React's strict mode removes and adds a page again at once during development
const pendingLeaves = new Map<string, number>();

export default function RoomPage(): ReactElement {
    const roomId = useParams().id!;
    return <Room key={roomId} roomId={roomId} />;
}

/**
 * A room, seen by its host or its guest. The host runs the game, and the guest gets its picture and sound.
 */
function Room({ roomId }: { roomId: string }): ReactElement {
    const { games } = useGames();
    const [room, setRoom] = useState<{ role: RoomRole, gameId: number } | null>(null);
    const [error, setError] = useState<string>("");

    useEffect(() => {
        let cancelled = false;
        let timer: number | undefined;
        let joined = false;
        clearTimeout(pendingLeaves.get(roomId));

        function keep(): void {
            keepGameRoomRequest(roomId)
                .then(present => {
                    if (!present && !cancelled) {
                        clearInterval(timer);
                        setError("This room has been closed");
                    }
                })
                .catch(reportError);        // Tried again at the next interval
        }

        joinGameRoomRequest(roomId)
            .then(result => {
                if (cancelled) {
                    return;
                }
                joined = true;
                setRoom(result);
                timer = window.setInterval(keep, KEEP_INTERVAL);
            })
            .catch(joinError => {
                reportError(joinError);
                if (!cancelled) setError(getErrorMessage(joinError, "Could not enter the room"));
            });

        return () => {
            cancelled = true;
            clearInterval(timer);
            if (joined) {
                pendingLeaves.set(roomId, window.setTimeout(() => leaveGameRoomRequest(roomId).catch(reportError), 100));
            }
        };
    }, [roomId]);

    const title = games.find(game => game.id === room?.gameId)?.title;

    return (
        <main className="rooms-page">
            <h1 className="rooms-title"> {title ?? "Game room"} </h1>
            <Link to={URL_ROOMS_PAGE}> {room?.role === "host" ? "Close the room" : "Back to the rooms"} </Link>

            {error ? <p className="message-failure" role="alert">{error}</p>
                : !room ? <p> Entering the room... </p>
                : room.role === "guest" ? <RoomGuest roomId={roomId} />
                : (
                    <>
                        <p> Keep this window visible, as the game pauses when it is hidden. </p>
                        <div className="rooms-emulator">
                            <Suspense fallback={<p> Loading emulator... </p>}>
                                <Emulator gameId={room.gameId} room={roomId} />
                            </Suspense>
                        </div>
                    </>
                )}
        </main>
    );
}
