/* eslint-disable @typescript-eslint/no-explicit-any */
import { createAudioCapture } from "../audio/capture";
import { createAudioPlayback } from "../audio/playback";
import type { ServerEvent } from "./types";

export interface VoiceSession {
    start: () => Promise<void>;
    stop: () => void;
}

export interface VoiceSessionDependencies {
    // Pipeline context actions
    startTurn: (ts: number) => void;
    sttStart: (ts: number) => void;
    sttEnd: (ts: number, transcript: string) => void;
    sttChunk: (transcript: string) => void;
    agentChunk: (ts: number, text: string) => void;
    ttsChunk: (ts: number) => void;
    finishTurn: () => void;
    setWaterfallData: (data: any) => void;
    recordTurn: (turn: any) => void;

    // Activity context actions
    addActivity: (type: any, label: string, text: string, args?: Record<string, unknown>) => void;
    logMessage: (message: string) => void;
    clearActivities: () => void;
    clearLogs: () => void;

    // Session context actions
    sessionReset: () => void;
    sessionSetStatus: (status: string) => void;
    sessionConnect: () => void;
    sessionDisconnect: () => void;

    // State getters
    getCurrentTurn: () => any;
    getSession: () => any;
}


export function createVoiceSession(deps: VoiceSessionDependencies): VoiceSession {
    let ws: WebSocket | null = null;
    let ttsFinishTimeout: ReturnType<typeof setTimeout> | null = null;
    const audioCapture = createAudioCapture();
    const audioPlayback = createAudioPlayback();

    function handleEvent(event: ServerEvent) {
        const turn = deps.getCurrentTurn();
        switch (event.type) {
            case "stt_chunk":
                if (!turn.active) {
                    // New turn - save previous waterfall data and reset
                    const prevTurn = deps.getCurrentTurn();
                    if (prevTurn.turnStartTs) {
                        deps.setWaterfallData({ ...prevTurn });
                    }
                    deps.startTurn(event.ts);
                    deps.sttStart(event.ts); // Start STT only on new turn
                } else if (!turn.sttStartTs) {
                    // Ensure sttStart is called if not already set
                    deps.sttStart(event.ts);
                }
                deps.sttChunk(event.transcript);
                break;

            case "stt_output":
                deps.sttEnd(event.ts, event.transcript);
                deps.addActivity("stt", "Transcription", event.transcript);
                break;

            case "agent_chunk":
                deps.agentChunk(event.ts, event.text);
                break;

            case "tool_call":
                deps.addActivity(
                    "tool",
                    `Tool: ${event.name}`,
                    "Called with arguments:",
                    event.args
                );
                deps.logMessage(`Tool call: ${event.name}`);
                break;

            case "tool_result":
                deps.addActivity("tool", `Tool Result: ${event.name}`, event.result as string);
                deps.logMessage(`Tool result: ${typeof event.result === "string" ? event.result : JSON.stringify(event.result)}`);
                break;

            case "tts_chunk": {
                const currentTurnState = deps.getCurrentTurn();
                if (!currentTurnState.ttsStartTs && currentTurnState.response) {
                    deps.addActivity("agent", "Agent Response", currentTurnState.response);
                }
                console.log("currentTurnState", currentTurnState)

                // record tts event itself for visibility
                // deps.addActivity("tts", "TTS Chunk", `timestamp ${event.ts}`);

                deps.ttsChunk(event.ts);

                // Validate audio data before playback
                if (event.audio) {
                    try {
                        audioPlayback.push(event.audio);
                    } catch (err) {
                        console.error("Error pushing audio:", err);
                        deps.logMessage("Error processing audio chunk");
                    }
                }

                // Debounce: finish turn after TTS stops
                if (ttsFinishTimeout) clearTimeout(ttsFinishTimeout);
                ttsFinishTimeout = setTimeout(() => {
                    const t = deps.getCurrentTurn();
                    if (t.active && t.sttEndTs && t.ttsEndTs) {
                        finishTurn();
                    }
                }, 300);
                break;
            }
        }
    }

    function finishTurn() {
        const turn = deps.getCurrentTurn();
        // Record metrics before marking turn as finished
        if (turn.active) {
            deps.setWaterfallData({ ...turn });
            deps.recordTurn(turn);
            deps.finishTurn();
        }
    }

    async function start(): Promise<void> {
        // Validate dependencies
        if (!deps || !deps.logMessage) {
            console.error("VoiceSession: Missing dependencies");
            throw new Error("VoiceSession dependencies not provided");
        }

        // Reset all state
        deps.sessionReset();
        deps.clearActivities();
        deps.clearLogs();
        audioPlayback.stop();

        deps.sessionSetStatus("connecting");

        // Connect WebSocket
        // const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
        // ws = new WebSocket(`${protocol}//${window.location.host}/ws`);
        ws = new WebSocket(`https://voice-agent-backend-czaf.onrender.com/ws`);
        ws.binaryType = "arraybuffer";

        ws.onopen = async () => {
            deps.sessionConnect();
            deps.logMessage("Session started");

            try {
                await audioCapture.start((chunk) => {
                    if (ws && ws.readyState === WebSocket.OPEN) {
                        try {
                            ws.send(chunk);
                        } catch (err) {
                            console.error("Error sending audio chunk:", err);
                            deps.logMessage("Error: Failed to send audio data");
                        }
                    }
                });
                deps.logMessage("Microphone access granted");
                deps.logMessage("Streaming PCM audio (16kHz, 16-bit, mono)");
            } catch (err) {
                console.error("Audio capture error:", err);
                const errorMsg = err instanceof Error ? err.message : "Unknown error";
                deps.logMessage(`Error: ${errorMsg}`);
                deps.sessionSetStatus("error");
                stop();
            }
        };

        ws.onmessage = async (event) => {
            try {
                const eventData: ServerEvent = JSON.parse(event.data);
                handleEvent(eventData);
            } catch (err) {
                console.error("Error parsing WebSocket message:", err);
                deps.logMessage("Error: Failed to parse server message");
            }
        };

        ws.onclose = () => {
            deps.sessionDisconnect();
            deps.logMessage("WebSocket disconnected");
        };

        ws.onerror = (e) => {
            console.error(e);
            deps.logMessage("WebSocket error");
            deps.sessionSetStatus("error");
        };
    }

    function stop(): void {
        try {
            deps.logMessage("Session ended");

            // Clear timeout
            if (ttsFinishTimeout) {
                clearTimeout(ttsFinishTimeout);
                ttsFinishTimeout = null;
            }

            // Stop audio
            try {
                audioPlayback.stop();
            } catch (err) {
                console.error("Error stopping playback:", err);
            }

            try {
                audioCapture.stop();
            } catch (err) {
                console.error("Error stopping capture:", err);
            }

            // Close WebSocket
            if (ws) {
                if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
                    ws.close();
                }
                ws = null;
            }

            deps.sessionReset();
        } catch (err) {
            console.error("Error in stop():", err);
        }
    }

    return { start, stop };

}