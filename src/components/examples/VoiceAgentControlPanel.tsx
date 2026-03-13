import { useState } from "react";
import { useSession } from "../contexts/SessionContext";
import { usePipeline } from "../contexts/PipelineContext";
import { useActivity } from "../contexts/ActivityContext";
import { useVoiceSession } from "../hooks/useVoiceSession";

/**
 * Complete example component demonstrating how to use all context hooks
 */
export function VoiceAgentControlPanel() {
    const session = useSession();
    const pipeline = usePipeline();
    const activity = useActivity();
    const { createSession } = useVoiceSession();
    console.log(activity)

    const [voiceSession, setVoiceSession] = useState<ReturnType<typeof createSession> | null>(null);

    const handleStartSession = async () => {
        const newSession = createSession();
        setVoiceSession(newSession);
        await newSession.start();
    };

    const handleStopSession = () => {
        if (voiceSession) {
            voiceSession.stop();
            setVoiceSession(null);
        }
    };

    return (
        <div style={{ padding: "20px", fontFamily: "monospace" }}>
            <h1>Voice Agent Control Panel</h1>

            {/* Session Status Section */}
            <section style={{ marginBottom: "20px", padding: "10px", border: "1px solid #ccc" }}>
                <h2>Session Status</h2>
                <p>Status: {session.session.status}</p>
                <p>Connected: {session.session.connected ? "Yes" : "No"}</p>
                <p>Recording: {session.session.recording ? "Yes" : "No"}</p>
                <p>Elapsed Time: {session.formattedTime}</p>

                <div style={{ marginTop: "10px" }}>
                    <button
                        onClick={handleStartSession}
                        disabled={session.session.connected}
                        style={{
                            padding: "10px 20px",
                            marginRight: "10px",
                            backgroundColor: session.session.connected ? "#ccc" : "#4CAF50",
                            color: "white",
                            border: "none",
                            cursor: session.session.connected ? "not-allowed" : "pointer",
                        }}
                    >
                        Start Session
                    </button>
                    <button
                        onClick={handleStopSession}
                        disabled={!session.session.connected}
                        style={{
                            padding: "10px 20px",
                            backgroundColor: !session.session.connected ? "#ccc" : "#f44336",
                            color: "white",
                            border: "none",
                            cursor: !session.session.connected ? "not-allowed" : "pointer",
                        }}
                    >
                        Stop Session
                    </button>
                </div>
            </section>

            {/* Pipeline Status Section */}
            <section style={{ marginBottom: "20px", padding: "10px", border: "1px solid #ccc" }}>
                <h2>Pipeline Status</h2>
                <p>Turn Active: {pipeline.currentTurn.active ? "Yes" : "No"}</p>
                <p>Transcript: {pipeline.currentTurn.transcript || "(empty)"}</p>
                <p>Agent Response: {pipeline.currentTurn.response || "(empty)"}</p>

                <div style={{ marginTop: "10px" }}>
                    <h3>Latency Stats</h3>
                    <p>Total Turns: {pipeline.latencyStats.turns}</p>
                    <p>
                        Avg STT Latency:{" "}
                        {pipeline.latencyStats.stt.length > 0
                            ? (
                                pipeline.latencyStats.stt.reduce((a, b) => a + b, 0) /
                                pipeline.latencyStats.stt.length
                            ).toFixed(0) + "ms"
                            : "N/A"}
                    </p>
                    <p>
                        Avg Agent Latency:{" "}
                        {pipeline.latencyStats.agent.length > 0
                            ? (
                                pipeline.latencyStats.agent.reduce((a, b) => a + b, 0) /
                                pipeline.latencyStats.agent.length
                            ).toFixed(0) + "ms"
                            : "N/A"}
                    </p>
                    <p>
                        Avg TTS Latency:{" "}
                        {pipeline.latencyStats.tts.length > 0
                            ? (
                                pipeline.latencyStats.tts.reduce((a, b) => a + b, 0) /
                                pipeline.latencyStats.tts.length
                            ).toFixed(0) + "ms"
                            : "N/A"}
                    </p>
                </div>
            </section>

            {/* Activity Log Section */}
            <section style={{ marginBottom: "20px", padding: "10px", border: "1px solid #ccc" }}>
                <h2>Activity Log</h2>
                <button
                    onClick={activity.clearActivities}
                    style={{
                        padding: "5px 10px",
                        marginBottom: "10px",
                        backgroundColor: "#ff9800",
                        color: "white",
                        border: "none",
                        cursor: "pointer",
                    }}
                >
                    Clear Activities
                </button>

                <div style={{ maxHeight: "200px", overflow: "auto", border: "1px solid #ddd" }}>
                    {(() => {
                        const filtered = activity.activities.filter(
                            (a) => a.type === "stt" || a.type === "tts"
                        );
                        if (filtered.length === 0) {
                            return <p style={{ color: "#999" }}>No transcription activities</p>;
                        }
                        return (
                            <ul style={{ margin: 0, paddingLeft: "20px" }}>
                                {filtered.map((act) => (
                                    <li key={act.id}>
                                        <strong>{act.label}</strong> ({act.type}): {act.text}
                                        {act.args && <pre>{JSON.stringify(act.args, null, 2)}</pre>}
                                    </li>
                                ))}
                            </ul>
                        );
                    })()}
                </div>
            </section>

            {/* Console Log Section */}
            <section style={{ padding: "10px", border: "1px solid #ccc" }}>
                <h2>Console Log</h2>
                <button
                    onClick={activity.clearLogs}
                    style={{
                        padding: "5px 10px",
                        marginBottom: "10px",
                        backgroundColor: "#ff9800",
                        color: "white",
                        border: "none",
                        cursor: "pointer",
                    }}
                >
                    Clear Logs
                </button>

                <div
                    style={{
                        maxHeight: "300px",
                        overflow: "auto",
                        border: "1px solid #ddd",
                        backgroundColor: "#f5f5f5",
                        padding: "10px",
                    }}
                >
                    {activity.logs.length === 0 ? (
                        <p style={{ color: "#999" }}>No logs yet</p>
                    ) : (
                        <ul style={{ margin: 0, paddingLeft: "20px" }}>
                            {activity.logs.map((log) => (
                                <li key={log.id}>
                                    [{new Date(log.timestamp).toLocaleTimeString()}] {log.message}
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </section>
        </div>
    );
}

export default VoiceAgentControlPanel;
