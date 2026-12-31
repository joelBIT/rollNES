import type { ReactElement } from "react";
import { useControllers } from "../../hooks/useControllers";
import { useEmulator } from "../../hooks/useEmulator";
import { isMobileDevice } from "../../utils";
import type { ButtonId, RegionChoice } from "../../types/types";
import { BUTTON_LABELS } from "../../config/gamepads";

import "./Emulator.css";

const PANEL_ORDER: ButtonId[] = ["up", "down", "left", "right", "select", "start", "a", "b"];

/**
 * The Emulator should be run on the App if using a mobile device.
 */
export function Emulator({gameId}: {gameId: number}): ReactElement {
    const { player1 } = useControllers();
    const isMobile = isMobileDevice();
    const { screenRef, reload, region, changeRegion, soundAvailable, error } = useEmulator(gameId, !isMobile);

    if (isMobile) {
        return (
            <section id="emulator">
                <h2 className="mobile-app-text"> You should use RollNES on the App if you are using a mobile device. </h2> 
            </section>
        );
    }

    return (
        <section id="emulator">
            <section id="reload-emulator">
                <button className="retro-button" onClick={reload}> Reset </button>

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

            <div className="nes-screen-frame">
                <div className="screen" ref={screenRef}></div>
            </div>
        </section>
    )
}