import { supabase } from "./supabase";

/**
 * Connects two browsers for a game. The host sends the picture and sound, and the guest sends back the buttons it holds,
 * both directly over WebRTC. A private Supabase Realtime channel (a WebSocket) only carries the messages that set that up.
 */

// Tells a browser its public address. Players behind strict networks would also need a TURN server, which relays the data.
const RTC_CONFIGURATION: RTCConfiguration = { iceServers: [{ urls: "stun:stun.l.google.com:19302" }] };

// The guest repeats its buttons this often, and a host that has heard nothing for a while takes it to be gone
const HEARTBEAT_INTERVAL = 1000;
const SILENCE_LIMIT = 5000;

type Signal =
    { type: "join", guest: string } |
    { type: "offer" | "answer", guest: string, description: RTCSessionDescriptionInit } |
    { type: "candidate", guest: string, from: "host" | "guest", candidate: RTCIceCandidateInit };

function openSignaling(room: string, onSignal: (signal: Signal) => void, onReady: () => void, onStatus: (status: string) => void) {
    const channel = supabase.channel(`room:${room}`, { config: { private: true } });     // Only for the room's two players

    channel
        .on("broadcast", { event: "signal" }, ({ payload }) => onSignal(payload as Signal))
        .subscribe((status) => {
            if (status === "SUBSCRIBED") {
                onReady();
            } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
                onStatus("Could not reach the signaling server.");
            }
        });

    return {
        send: (signal: Signal) => { channel.send({ type: "broadcast", event: "signal", payload: signal }); },
        close: () => { supabase.removeChannel(channel); }
    };
}

/**
 * Waits in the room for a guest. A new guest takes the place of one whose connection is gone, others are ignored.
 *
 * @returns a function that ends the session
 */
export function hostGame(room: string, { getStream, onButtons, onStatus }: {
    getStream: () => MediaStream | null,
    onButtons: (buttons: number) => void,
    onStatus: (status: string) => void
}): () => void {
    let peer: RTCPeerConnection | null = null;
    let guest: string | null = null;
    let lastHeard = 0;          // 0 until the guest's first message

    function drop(): void {
        lastHeard = 0;
        peer?.getSenders().forEach(sender => sender.track?.stop());
        peer?.close();
        peer = null;
        guest = null;
        onButtons(0);
    }

    async function connect(id: string): Promise<void> {
        const stream = getStream();
        if (!stream) {
            onStatus("This browser cannot capture the game.");
            return;
        }

        const connection = new RTCPeerConnection(RTC_CONFIGURATION);
        peer = connection;
        guest = id;

        const input = connection.createDataChannel("input");
        input.onmessage = ({ data }) => {
            lastHeard = Date.now();
            onButtons(Number(data) & 0xff);
        };
        input.onclose = () => { if (peer === connection) { drop(); onStatus("The player left. Waiting for another."); } };

        connection.onicecandidate = ({ candidate }) => {
            if (candidate) {
                signaling.send({ type: "candidate", guest: id, from: "host", candidate: candidate.toJSON() });
            }
        };
        connection.onconnectionstatechange = () => {
            if (peer !== connection) {
                return;
            }
            if (connection.connectionState === "connected") {
                onStatus("A player is connected as player 2.");
            } else if (connection.connectionState === "failed") {
                drop();
                onStatus("The connection failed. Waiting for a player.");
            }
        };

        stream.getTracks().forEach(track => connection.addTrack(track, stream));
        await connection.setLocalDescription();
        signaling.send({ type: "offer", guest: id, description: connection.localDescription!.toJSON() });
        onStatus("A player is connecting...");
    }

    const signaling = openSignaling(room, (signal) => {
        if (signal.type === "join") {
            if (!peer) {
                connect(signal.guest).catch(error => { console.error(error); drop(); });
            }
        } else if (signal.guest === guest) {
            if (signal.type === "answer") {
                peer?.setRemoteDescription(signal.description).catch(console.error);
            } else if (signal.type === "candidate" && signal.from === "guest") {
                peer?.addIceCandidate(signal.candidate).catch(console.error);
            }
        }
    }, () => onStatus("Waiting for a player..."), onStatus);

    const watchdog = window.setInterval(() => {
        if (lastHeard && Date.now() - lastHeard > SILENCE_LIMIT) {
            drop();
            onStatus("The player left. Waiting for another.");
        }
    }, HEARTBEAT_INTERVAL);

    return () => {
        clearInterval(watchdog);
        drop();
        signaling.close();
    };
}

/**
 * Joins the host of a room.
 *
 * @returns send: call with the buttons now held. leave: ends the session.
 */
export function joinGame(room: string, { onStream, onStatus }: {
    onStream: (stream: MediaStream) => void,
    onStatus: (status: string) => void
}): { send: (buttons: number) => void, leave: () => void } {
    const guest = Math.random().toString(36).slice(2);       // randomUUID() is missing over plain HTTP
    const connection = new RTCPeerConnection(RTC_CONFIGURATION);
    const candidates: RTCIceCandidateInit[] = [];      // Those that arrived before the offer had been applied
    let input: RTCDataChannel | null = null;
    let held = 0;
    let joining: number | undefined;
    const heartbeat = window.setInterval(() => send(held), HEARTBEAT_INTERVAL);

    connection.ontrack = ({ streams, receiver }) => {
        receiver.jitterBufferTarget = 0;        // Show frames as they arrive, as smoothness costs input lag
        onStream(streams[0]);
    };
    connection.ondatachannel = ({ channel }) => {
        input = channel;
        input.onopen = () => input?.send(String(held));
        input.onclose = () => onStatus("The host ended the game.");
    };
    connection.onicecandidate = ({ candidate }) => {
        if (candidate) {
            signaling.send({ type: "candidate", guest, from: "guest", candidate: candidate.toJSON() });
        }
    };
    connection.onconnectionstatechange = () => {
        if (connection.connectionState === "connected") {
            onStatus("Connected. You are player 2.");
        } else if (connection.connectionState === "failed") {
            onStatus("The connection failed.");
        }
    };

    async function answer(description: RTCSessionDescriptionInit): Promise<void> {
        await connection.setRemoteDescription(description);
        await Promise.all(candidates.splice(0).map(candidate => connection.addIceCandidate(candidate)));
        await connection.setLocalDescription();
        signaling.send({ type: "answer", guest, description: connection.localDescription!.toJSON() });
    }

    const signaling = openSignaling(room, (signal) => {
        if (signal.type === "join" || signal.guest !== guest) {
            return;
        }
        if (signal.type === "offer") {
            clearInterval(joining);
            answer(signal.description).catch(console.error);
        } else if (signal.type === "candidate" && signal.from === "host") {
            if (connection.remoteDescription) {
                connection.addIceCandidate(signal.candidate).catch(console.error);
            } else {
                candidates.push(signal.candidate);
            }
        }
    }, () => {
        onStatus("Looking for the host...");
        clearInterval(joining);
        signaling.send({ type: "join", guest });
        joining = window.setInterval(() => signaling.send({ type: "join", guest }), 2000);     // The host may not be there yet
    }, onStatus);

    function send(buttons: number): void {
        held = buttons;
        if (input?.readyState === "open") {
            input.send(String(buttons));
        }
    }

    return {
        send,
        leave(): void {
            clearInterval(heartbeat);
            clearInterval(joining);
            connection.close();
            signaling.close();
        }
    };
}
