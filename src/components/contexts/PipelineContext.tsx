import React, { createContext, useContext, useState, useCallback } from "react";
import type { LatencyStats, TurnState } from "../lib/types";

interface PipelineContextType {
    currentTurn: TurnState;
    waterfallData: TurnState | null;
    latencyStats: LatencyStats;
    startTurn: (ts: number) => void;
    sttStart: (ts: number) => void;
    sttEnd: (ts: number, transcript: string) => void;
    sttChunk: (transcript: string) => void;
    agentStart: (ts: number) => void;
    agentChunk: (ts: number, text: string) => void;
    ttsStart: (ts: number) => void;
    ttsChunk: (ts: number) => void;
    finishTurn: () => void;
    resetTurn: () => void;
    setWaterfallData: (data: TurnState | null) => void;
    recordTurn: (turn: TurnState) => void;
    resetLatencyStats: () => void;
}

const initialTurnState: TurnState = {
    active: false,
    turnStartTs: null,
    sttStartTs: null,
    sttEndTs: null,
    agentStartTs: null,
    agentEndTs: null,
    ttsStartTs: null,
    ttsEndTs: null,
    transcript: "",
    response: "",
};

const PipelineContext = createContext<PipelineContextType | undefined>(undefined);

export function PipelineProvider({ children }: { children: React.ReactNode }) {
    const [currentTurn, setCurrentTurn] = useState<TurnState>(initialTurnState);
    const [waterfallData, setWaterfallDataState] = useState<TurnState | null>(null);
    const [latencyStats, setLatencyStats] = useState<LatencyStats>({
        turns: 0,
        stt: [],
        agent: [],
        tts: [],
        total: [],
    });

    const startTurn = useCallback((ts: number) => {
        setCurrentTurn({
            ...initialTurnState,
            active: true,
            turnStartTs: ts,
        });
    }, []);

    const sttStart = useCallback((ts: number) => {
        setCurrentTurn((t) => ({
            ...t,
            sttStartTs: t.sttStartTs ?? ts,
        }));
    }, []);

    const sttEnd = useCallback((ts: number, transcript: string) => {
        setCurrentTurn((t) => ({
            ...t,
            sttEndTs: ts,
            transcript,
        }));
    }, []);

    const sttChunk = useCallback((transcript: string) => {
        setCurrentTurn((t) => ({
            ...t,
            transcript,
        }));
    }, []);

    const agentStart = useCallback((ts: number) => {
        setCurrentTurn((t) => ({
            ...t,
            agentStartTs: t.agentStartTs ?? ts,
        }));
    }, []);

    const agentChunk = useCallback((ts: number, text: string) => {
        setCurrentTurn((t) => ({
            ...t,
            agentStartTs: t.agentStartTs ?? ts,
            agentEndTs: ts,
            response: t.response + text,
        }));
    }, []);

    const ttsStart = useCallback((ts: number) => {
        setCurrentTurn((t) => ({
            ...t,
            ttsStartTs: t.ttsStartTs ?? ts,
        }));
    }, []);

    const ttsChunk = useCallback((ts: number) => {
        setCurrentTurn((t) => ({
            ...t,
            ttsStartTs: t.ttsStartTs ?? ts,
            ttsEndTs: ts,
        }));
    }, []);

    const finishTurn = useCallback(() => {
        setCurrentTurn((t) => ({
            ...t,
            active: false,
        }));
    }, []);

    const resetTurn = useCallback(() => {
        setCurrentTurn(initialTurnState);
    }, []);

    const recordTurn = useCallback((turn: TurnState) => {
        const sttLatency =
            turn.sttEndTs && turn.sttStartTs
                ? turn.sttEndTs - turn.sttStartTs
                : null;
        const agentLatency =
            turn.agentEndTs && turn.agentStartTs
                ? turn.agentEndTs - turn.agentStartTs
                : null;
        const ttsLatency =
            turn.ttsEndTs && turn.ttsStartTs ? turn.ttsEndTs - turn.ttsStartTs : null;

        if (sttLatency !== null && agentLatency !== null && ttsLatency !== null) {
            setLatencyStats((s) => ({
                turns: s.turns + 1,
                stt: [...s.stt, sttLatency],
                agent: [...s.agent, agentLatency],
                tts: [...s.tts, ttsLatency],
                total: [...s.total, sttLatency + agentLatency + ttsLatency],
            }));
        }
    }, []);

    const resetLatencyStats = useCallback(() => {
        setLatencyStats({
            turns: 0,
            stt: [],
            agent: [],
            tts: [],
            total: [],
        });
    }, []);

    const setWaterfallData = useCallback((data: TurnState | null) => {
        setWaterfallDataState(data);
    }, []);

    return (
        <PipelineContext.Provider
            value={{
                currentTurn,
                waterfallData,
                latencyStats,
                startTurn,
                sttStart,
                sttEnd,
                sttChunk,
                agentStart,
                agentChunk,
                ttsStart,
                ttsChunk,
                finishTurn,
                resetTurn,
                setWaterfallData,
                recordTurn,
                resetLatencyStats,
            }}
        >
            {children}
        </PipelineContext.Provider>
    );
}

export function usePipeline() {
    const context = useContext(PipelineContext);
    if (!context) {
        throw new Error("usePipeline must be used within PipelineProvider");
    }
    return context;
}
