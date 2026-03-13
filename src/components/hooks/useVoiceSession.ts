import { useCallback } from "react";
import { createVoiceSession, type VoiceSessionDependencies } from "../lib/websocket";
import { usePipeline } from "../contexts/PipelineContext";
import { useActivity } from "../contexts/ActivityContext";
import { useSession } from "../contexts/SessionContext";

export function useVoiceSession() {
    const pipeline = usePipeline();
    const activity = useActivity();
    const session = useSession();

    const createSession = useCallback(() => {
        const deps: VoiceSessionDependencies = {
            // Pipeline context actions
            startTurn: pipeline.startTurn,
            sttStart: pipeline.sttStart,
            sttEnd: pipeline.sttEnd,
            sttChunk: pipeline.sttChunk,
            agentChunk: pipeline.agentChunk,
            ttsChunk: pipeline.ttsChunk,
            finishTurn: pipeline.finishTurn,
            setWaterfallData: pipeline.setWaterfallData,
            recordTurn: pipeline.recordTurn,

            // Activity context actions
            addActivity: activity.addActivity,
            logMessage: activity.logMessage,
            clearActivities: activity.clearActivities,
            clearLogs: activity.clearLogs,

            // Session context actions
            sessionReset: session.reset,
            sessionSetStatus: session.setStatus as (status: string) => void,
            sessionConnect: session.connect,
            sessionDisconnect: session.disconnect,

            // State getters
            getCurrentTurn: () => pipeline.currentTurn,
            getSession: () => session.session,
        };

        return createVoiceSession(deps);
    }, [
        pipeline.startTurn,
        pipeline.sttStart,
        pipeline.sttEnd,
        pipeline.sttChunk,
        pipeline.agentChunk,
        pipeline.ttsChunk,
        pipeline.finishTurn,
        pipeline.setWaterfallData,
        pipeline.recordTurn,
        activity.addActivity,
        activity.logMessage,
        activity.clearActivities,
        activity.clearLogs,
        session.reset,
        session.setStatus,
        session.connect,
        session.disconnect,
        pipeline.currentTurn,
        session.session,
    ]);

    return { createSession };
}
