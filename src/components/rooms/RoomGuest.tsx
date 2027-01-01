import { useEffect, useRef, useState, type ReactElement } from "react";
import { BUTTON_IDS, loadControllers, loadPadBindings } from "../../config/gamepads";
import { BUTTON_BITS, gamepadButtons, watchGamepads } from "../../lib/gamepadInput";
import { joinGame } from "../../lib/netplay";

/**
 * What the guest of a room sees: the host's game, controlled with the guest's own player 1 keys or gamepad.
 */
export function RoomGuest({ roomId }: { roomId: string }): ReactElement {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [attempt, setAttempt] = useState(0);      // 0 until the guest has asked to play
    const [status, setStatus] = useState("");

    // Joining takes a click, without which the browser would not play the sound
    useEffect(() => {
        if (attempt === 0) {
            return;
        }

        const session = joinGame(roomId, {
            onStatus: setStatus,
            onStream: (stream) => {
                const video = videoRef.current;
                if (video && video.srcObject !== stream) {
                    video.srcObject = stream;
                    video.play().catch(console.warn);
                }
            }
        });

        // The guest uses their own player 1 keys and gamepad buttons
        const keys = loadControllers()[1];
        const bits = new Map(BUTTON_IDS.map(id => [keys[id], BUTTON_BITS[id]]));
        const padBindings = loadPadBindings()[1];
        let keyButtons = 0;
        let padButtons = 0;
        let sent = 0;

        function send(): void {
            const buttons = keyButtons | padButtons;
            if (buttons !== sent) {
                sent = buttons;
                session.send(buttons);
            }
        }

        function onKey(event: KeyboardEvent): void {
            const bit = bits.get(event.code);
            if (bit === undefined || event.ctrlKey || event.metaKey) {
                return;
            }
            event.preventDefault();
            keyButtons = event.type === "keydown" ? keyButtons | bit : keyButtons & ~bit;
            send();
        }

        function onBlur(): void {
            keyButtons = 0;
            send();
        }

        document.addEventListener("keydown", onKey);
        document.addEventListener("keyup", onKey);
        window.addEventListener("blur", onBlur);
        const stopGamepads = watchGamepads((pads) => {
            padButtons = pads[0] ? gamepadButtons(pads[0], padBindings) : 0;
            send();
        });

        return () => {
            document.removeEventListener("keydown", onKey);
            document.removeEventListener("keyup", onKey);
            window.removeEventListener("blur", onBlur);
            stopGamepads();
            session.leave();
        };
    }, [roomId, attempt]);

    if (attempt === 0) {
        return <button className="retro-button" onClick={() => setAttempt(1)}> Play as player 2 </button>;
    }

    return (
        <>
            <p role="status"><b>{status}</b></p>
            <button className="retro-button" onClick={(event) => { event.currentTarget.blur(); setAttempt(attempt + 1); }}> Reconnect </button>
            <video ref={videoRef} className="rooms-video" playsInline></video>
        </>
    );
}
