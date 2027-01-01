import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { useControllers } from "./useControllers";
import { ROMS_URL } from "../config/env";
import { PLAYERS } from "../config/gamepads";
import { readItem, writeItem } from "../config/storage";
import { gamepadButtons, watchGamepads } from "../lib/gamepadInput";
import type { RegionChoice } from "../types/types";
import { reportError } from "../errors";

const SHUTDOWN_TIMEOUT = 3000;      // Milliseconds the worker gets to store the game's progress before it is stopped

/**
 * Runs the RollNES emulator for the supplied game. Creates the canvas, worker, audio, key and gamepad listeners, and tears
 * everything down again when the game changes, the hook is disabled or the component unmounts.
 *
 * @param gameId    The game to load.
 * @param enabled   Set to false to skip everything (for example on mobile devices). Hooks can't be called conditionally.
 * @returns         screenRef: attach to the element that should contain the canvas. reset: restart the game.
 *                  region, changeRegion: the TV system. A change restarts a running game, if the player agrees.
 *                  setTouchButtons: the buttons held on the on-screen controls, which belong to player 1.
 *                  setRemoteButtons: the buttons held by a player on another computer, who is player 2.
 *                  getStream: the picture and sound of the game, for sending to that player, or null if there is none.
 *                  soundAvailable: false when the browser cannot play the sound.
 *                  error: a message if the emulator or the ROM could not be loaded, or the game stopped.
 */
export function useEmulator(gameId: number, enabled: boolean = true): {
    screenRef: RefObject<HTMLDivElement | null>,
    reset: () => void,
    region: RegionChoice,
    changeRegion: (region: RegionChoice) => void,
    soundAvailable: boolean,
    error: string | null,
    setTouchButtons: (buttons: number) => void,
    setRemoteButtons: (buttons: number) => void,
    getStream: () => MediaStream | null
} {
    const { getControllersConfiguration, padBindings } = useControllers();
    const screenRef = useRef<HTMLDivElement>(null);
    const workerRef = useRef<Worker | null>(null);
    const gameStartedRef = useRef(false);       // Once true, the keys of the controllers belong to the game
    const romRef = useRef<Uint8Array | null>(null);         // The downloaded ROM, kept for restarting the game
    const touchButtonsRef = useRef(0);          // Held on the on-screen controls
    const remoteButtonsRef = useRef(0);         // Held by a player on another computer
    const sendButtonsRef = useRef<(() => void) | null>(null);       // Sends gamepad, touch and remote buttons to the running worker
    const getStreamRef = useRef<(() => MediaStream) | null>(null);
    const configurationRef = useRef(getControllersConfiguration);
    const padBindingsRef = useRef(padBindings);
    const [region, setRegion] = useState<RegionChoice>(() => readItem("region") ?? "Auto");
    const regionRef = useRef(region);
    const [error, setError] = useState<string | null>(null);
    const soundAvailable = "AudioWorkletNode" in window;       // Browsers only offer it over HTTPS or from localhost

    useEffect(() => {       // Always use the latest controller configuration without restarting the emulator when its identity changes
        configurationRef.current = getControllersConfiguration;
        padBindingsRef.current = padBindings;
    });

    /**
     * Downloads the whole ROM and sends it to the worker. Used on start, and by reset if there is no copy to use.
     */
    const loadRom = useCallback(async (signal?: AbortSignal): Promise<void> => {
        setError(null);

        try {
            const response = await fetch(`${ROMS_URL}/${gameId}.nes?download`, { signal });
            if (!response.ok) {
                throw new Error(`Could not load ROM (HTTP ${response.status})`);
            }

            const rom = new Uint8Array(await response.arrayBuffer());       // The whole body, however large the ROM is
            romRef.current = rom;
            workerRef.current?.postMessage({ event: 'readFile', data: rom });        // A copy, the ROM stays here
        } catch (loadError) {
            if ((loadError as Error).name === "AbortError") {
                return;
            }

            reportError(loadError);
            setError("Could not load the game. Press Reset to try again.");
        }
    }, [gameId]);

    useEffect(() => {
        const screen = screenRef.current;
        if (!enabled || !screen) {
            return;
        }

        let cancelled = false;
        let audioNode: AudioWorkletNode | null = null;
        let worker: Worker;
        const abortController = new AbortController();

        // The canvas is created here because transferControlToOffscreen() works only once per canvas element
        const canvas = document.createElement("canvas");
        canvas.id = "canvas";
        canvas.width = 256;
        canvas.height = 240;
        screen.appendChild(canvas);

        try {
            worker = new Worker('/emulator.js', { type: "module" });
            const offscreen = canvas.transferControlToOffscreen();
            worker.postMessage({ canvas: offscreen }, [offscreen]);      // Has to be the first message
        } catch (setupError) {
            reportError(setupError);
            canvas.remove();
            setError("Your browser cannot run the emulator.");
            return;
        }

        workerRef.current = worker;
        const audioContext = new AudioContext();
        let soundOut: MediaStreamAudioDestinationNode | null = null;      // Made when a stream is first asked for

        getStreamRef.current = () => {
            if (!soundOut) {
                soundOut = audioContext.createMediaStreamDestination();
                audioNode?.connect(soundOut);
            }

            return new MediaStream([...canvas.captureStream(60).getVideoTracks(), ...soundOut.stream.getAudioTracks().map(track => track.clone())]);      // Clones, as the caller may stop them
        };

        // Writes to the APU made before the audio had loaded, null once there is no need to keep any
        let apuBacklog: { writes: unknown[], end: number, region?: string } | null =
            audioContext.audioWorklet ? { writes: [], end: 0 } : null;

        worker.onmessage = ({ data }) => {
            if (data.event === 'started') {
                gameStartedRef.current = true;
                setError(null);
            } else if (data.event === 'stopped') {
                gameStartedRef.current = false;
            } else if (data.event === 'error') {
                romRef.current = null;      // The file may be what is wrong, so reset downloads it again
                setError(data.message);
            } else if (apuBacklog === null) {
                audioNode?.port.postMessage(data);          // Send address and data to the APU
            } else if (data.writes) {
                apuBacklog.writes.push(...data.writes);
                apuBacklog.end = data.end;
                apuBacklog.region = data.region;
            } else {
                apuBacklog = { writes: [], end: 0 };        // A reset, the writes before it no longer matter
            }
        };

        worker.onerror = (event) => {
            reportError(event.message);
            setError("The emulator stopped working. Reload the page to try again.");
        };

        async function initSound(): Promise<void> {
            if (!audioContext.audioWorklet) {
                return;
            }

            try {
                await audioContext.audioWorklet.addModule('/apu-worklet.js', { credentials: "omit" });
                if (cancelled) {
                    return;
                }

                audioNode = new AudioWorkletNode(audioContext, "apu-worklet");
                audioNode.connect(audioContext.destination);
                if (soundOut) {
                    audioNode.connect(soundOut);
                }
                if (apuBacklog?.writes.length) {
                    audioNode.port.postMessage(apuBacklog);     // Their moment has passed, so the APU applies them at once, in order
                }
            } catch (audioError) {
                reportError(audioError);
            }

            apuBacklog = null;
        }

        function resumeAudio(): void {
            // Safari also has an "interrupted" state, for example after a phone call
            if (audioContext.state !== "running" && audioContext.state !== "closed" && document.visibilityState === "visible") {
                audioContext.resume().catch(() => {});      // Browsers may start audio suspended until the user interacts with the page
            }
        }

        const configuration = configurationRef.current();
        const gameKeys = new Set(configuration.map(({ value }) => value));

        /**
         * While a game is played, its keys must not also act on the page (scrolling, clicking the focused button). Browser
         * shortcuts such as Ctrl+R and Alt+Left are left alone, unless Alt is bound to a button.
         */
        function keepFromPage(event: KeyboardEvent): void {
            const altShortcut = event.altKey && !gameKeys.has('AltLeft') && !gameKeys.has('AltRight');
            if (gameStartedRef.current && gameKeys.has(event.code) && !event.ctrlKey && !event.metaKey && !altShortcut) {
                event.preventDefault();
            }
        }

        /** Keys pressed in a dialog or a form field are not meant for the game */
        function isForPage(event: KeyboardEvent): boolean {
            return document.querySelector("dialog[open]") !== null
                || (event.target instanceof Element && event.target.closest("input, textarea, select") !== null);
        }

        function onKeyUp(event: KeyboardEvent): void {
            if (!isForPage(event)) {
                keepFromPage(event);        // Some browsers click a button when Space is released
            }
            worker.postMessage({ event: 'keyup', value: event.code });
        }

        function onKeyDown(event: KeyboardEvent): void {
            resumeAudio();
            if (isForPage(event)) {
                return;
            }

            worker.postMessage({ event: 'keydown', value: event.code });
            keepFromPage(event);
        }

        // The first gamepad to be used is player 1's and the next player 2's. An unplugged one's place is free again.
        const playerPads: (number | null)[] = PLAYERS.map(() => null);
        let padButtons: number[] = PLAYERS.map(() => 0);
        let sentButtons: (number | null)[] = PLAYERS.map(() => 0);

        // Player 1 may use the touch controls and a gamepad at once, and player 2 may be on another computer
        function sendButtons(): void {
            const buttons = padButtons.map((value, player) => value | (player === 0 ? touchButtonsRef.current : remoteButtonsRef.current));

            if (buttons.some((value, i) => value !== sentButtons[i])) {
                sentButtons = buttons;
                worker.postMessage({ event: 'gamepad', value: buttons });
                if (buttons.some(value => value !== 0)) {
                    resumeAudio();
                }
            }
        }

        function onGamepads(pads: Gamepad[]): void {
            playerPads.forEach((index, player) => {
                if (!pads.some(pad => pad.index === index)) {
                    playerPads[player] = null;
                }
            });
            for (const pad of pads) {
                const free = playerPads.indexOf(null);
                if (free >= 0 && !playerPads.includes(pad.index)) {
                    playerPads[free] = pad.index;
                }
            }

            padButtons = PLAYERS.map((player, i) => {
                const pad = pads.find(candidate => candidate.index === playerPads[i]);
                return pad ? gamepadButtons(pad, padBindingsRef.current[player]) : 0;
            });

            sendButtons();
        }

        // A key let go while the window is out of focus sends no keyup, so every button is released when focus is lost
        function onBlur(): void {
            touchButtonsRef.current = 0;        // A finger still down reports again when it moves
            worker.postMessage({ event: 'releaseAll' });

            if (remoteButtonsRef.current) {         // A remote player's window has not lost its focus
                sentButtons = PLAYERS.map(() => null);
                padButtons = PLAYERS.map(() => 0);
                sendButtons();
            }
        }

        // That released the gamepads' buttons too. One still held on return can be read, so all are sent again
        function onFocus(): void {
            sentButtons = PLAYERS.map(() => null);
        }

        let resumeWhenShown = false;        // True if there was sound to bring back when the page was hidden

        // A hidden page gets no animation frames, so the audio is suspended along with the game, and progress is saved
        function onVisibilityChange(): void {
            if (document.visibilityState === 'hidden') {
                worker.postMessage({ event: 'save' });
                resumeWhenShown ||= audioContext.state === 'running';
                audioContext.suspend().catch(() => {});
            } else if (resumeWhenShown) {
                resumeWhenShown = false;
                resumeAudio();
            }
        }

        initSound();
        resumeAudio();
        document.addEventListener("keyup", onKeyUp, true);
        document.addEventListener("keydown", onKeyDown, true);
        document.addEventListener("pointerdown", resumeAudio, true);
        document.addEventListener("pointerup", resumeAudio, true);      // For touch, only the release counts as interaction
        sendButtonsRef.current = sendButtons;
        document.addEventListener("visibilitychange", onVisibilityChange);
        window.addEventListener("blur", onBlur);
        window.addEventListener("focus", onFocus);
        const stopGamepads = watchGamepads(onGamepads);

        worker.postMessage({ event: 'region', value: regionRef.current });
        worker.postMessage({ event: 'configuration', data: configuration });
        loadRom(abortController.signal);

        return () => {
            cancelled = true;
            abortController.abort();
            stopGamepads();
            document.removeEventListener("keyup", onKeyUp, true);       // Same capture flag as when added
            document.removeEventListener("keydown", onKeyDown, true);
            document.removeEventListener("pointerdown", resumeAudio, true);
            document.removeEventListener("pointerup", resumeAudio, true);
            sendButtonsRef.current = null;
            getStreamRef.current = null;
            touchButtonsRef.current = 0;
            remoteButtonsRef.current = 0;
            document.removeEventListener("visibilitychange", onVisibilityChange);
            window.removeEventListener("blur", onBlur);
            window.removeEventListener("focus", onFocus);

            worker.onmessage = null;
            worker.onerror = null;
            worker.postMessage({ event: 'shutdown' });      // Closes itself when the progress is stored
            setTimeout(() => worker.terminate(), SHUTDOWN_TIMEOUT);
            workerRef.current = null;
            romRef.current = null;
            gameStartedRef.current = false;

            audioNode?.disconnect();
            audioContext.close().catch(() => {});

            canvas.remove();
        };
    }, [gameId, enabled, loadRom]);

    /**
     * A game finds out which console it is on when it starts, so a change restarts the one that is running.
     */
    function changeRegion(next: RegionChoice): void {
        if (gameStartedRef.current && !confirm("The game has to restart to change the TV system. Restart it now?")) {
            return;
        }

        regionRef.current = next;
        setRegion(next);
        writeItem("region", next);
        workerRef.current?.postMessage({ event: 'region', value: next });
    }

    const setTouchButtons = useCallback((buttons: number): void => {
        touchButtonsRef.current = buttons;
        sendButtonsRef.current?.();
    }, []);

    const setRemoteButtons = useCallback((buttons: number): void => {
        remoteButtonsRef.current = buttons;
        sendButtonsRef.current?.();
    }, []);

    const getStream = useCallback((): MediaStream | null => {
        try {
            return getStreamRef.current?.() ?? null;
        } catch (streamError) {
            reportError(streamError);           // Not every browser can capture a canvas that a worker draws on
            return null;
        }
    }, []);

    /**
     * Turns the console off and on again with the same cartridge.
     */
    function reset(): void {
        if (romRef.current) {
            setError(null);
            workerRef.current?.postMessage({ event: 'readFile', data: romRef.current });
        } else {
            loadRom();
        }
    }

    return { screenRef, reset, region, changeRegion, soundAvailable, error, setTouchButtons, setRemoteButtons, getStream };
}
