import { useEffect, useState, type ReactElement } from "react";
import { hostGame } from "../../lib/netplay";
import { useControllers } from "../../hooks/useControllers";
import { useEmulator } from "../../hooks/useEmulator";
import { useTouchScreen } from "../../hooks/useTouchScreen";
import { isPhone } from "../../utils";
import { TouchControls } from "./TouchControls";
import type { ButtonId, RegionChoice } from "../../types/types";
import { BUTTON_LABELS } from "../../config/gamepads";

import "./Emulator.css";

const PANEL_ORDER: ButtonId[] = ["up", "down", "left", "right", "select", "start", "a", "b"];

/**
 * The Emulator should be run on the App if using a phone. Touch screens get on-screen controls.
 *
 * @param room      The ID of a game room to host: a player who joins it is player 2.
 */
export function Emulator({gameId, room}: {gameId: number, room?: string}): ReactElement {
    const { player1 } = useControllers();
    const phone = isPhone();
    const touch = useTouchScreen();
    const { screenRef, reset, region, changeRegion, soundAvailable, error, setTouchButtons, setRemoteButtons, getStream } = useEmulator(gameId, !phone);
    const [roomStatus, setRoomStatus] = useState<string>("Opening the room...");

    // After useEmulator's own effects, so there is a game to send
    useEffect(() => {
        if (room && !phone) {
            return hostGame(room, { getStream, onButtons: setRemoteButtons, onStatus: setRoomStatus });
        }
    }, [room, phone, getStream, setRemoteButtons]);

    if (phone) {
        return (
            <section id="emulator">
                <h2 className="mobile-app-text"> You should use RollNES on the App if you are using a phone. </h2> 
            </section>
        );
    }

    return (
        <section id="emulator" className={touch ? "has-touch" : undefined}>
            <section id="reload-emulator">
                <button 
                    className="retro-button" 
                    onClick={(event) => { 
                        event.currentTarget.blur();     // Or Enter and Space would press it again and lose the progress
                        reset(); 
                    }}
                > 
                    Reset 
                </button>

                {room && <h3 className="reload-emulator__hint" role="status"> {roomStatus} </h3>}
                {error && <h3 className="message-failure" role="alert"> {error} </h3>}
                {!soundAvailable && <h3 className="message-failure"> Sound needs a secure (HTTPS) connection </h3>}

                <label className="reload-emulator__region">
                    TV system
                    <select 
                        className="tv-system-select"
                        value={region} 
                        onChange={(event) => { 
                            event.target.blur();        // The keys that follow are meant for the game
                            changeRegion(event.target.value as RegionChoice); 
                        }}
                    >
                        <optgroup className="tv-system-select__options">
                            <option value="Auto">Auto</option>
                            <option value="NTSC">NTSC</option>
                            <option value="PAL">PAL</option>
                        </optgroup>
                    </select>
                </label>

                <section id="player1-controller">
                    <h3 className="player1-controller__title"> Player 1 </h3>
                    {
                        PANEL_ORDER.map((id: ButtonId) => (
                            <h3 key={id} className="player1-controller__text"> <b>{BUTTON_LABELS[id]}:</b> {player1[id]} </h3>
                        ))
                    }
                </section>

                <p className="reload-emulator__hint"> 
                    Gamepads work too: the first one you use is player 1, the next player 2. Change the buttons in the Controller tab. 
                </p>
            </section>

            {/* Always rendered, as the canvas in it must survive the touch controls appearing */}
            <div className="nes-play">
                {touch && <TouchControls onChange={setTouchButtons} />}

                <div className="nes-screen-frame">
                    <div className="screen" ref={screenRef}></div>
                </div>
            </div>
        </section>
    )
}