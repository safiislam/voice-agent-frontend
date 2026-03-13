import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import type { SessionState } from "../lib/types";

interface SessionContextType {
    session: SessionState;
    formattedTime: string;
    connect: () => void;
    disconnect: () => void;
    setStatus: (status: SessionState["status"]) => void;
    reset: () => void;
}

const SessionContext = createContext<SessionContextType | undefined>(undefined);

export function SessionProvider({ children }: { children: React.ReactNode }) {
    const [session, setSession] = useState<SessionState>({
        connected: false,
        recording: false,
        status: "ready",
        startTime: null,
        elapsed: 0,
    });
    const [formattedTime, setFormattedTime] = useState<string>("0:00");

    // Timer effect for elapsed time
    useEffect(() => {
        let timerInterval: ReturnType<typeof setInterval> | null = null;

        if (session.connected && session.startTime) {
            timerInterval = setInterval(() => {
                setSession((s) => ({
                    ...s,
                    elapsed: s.startTime
                        ? Math.floor((Date.now() - s.startTime) / 1000)
                        : 0,
                }));
            }, 1000);
        }

        return () => {
            if (timerInterval) {
                clearInterval(timerInterval);
            }
        };
    }, [session.connected, session.startTime]);

    // Update formatted time whenever elapsed changes
    useEffect(() => {
        const mins = Math.floor(session.elapsed / 60);
        const secs = session.elapsed % 60;
        setFormattedTime(`${mins}:${secs.toString().padStart(2, "0")}`);
    }, [session.elapsed]);

    const connect = useCallback(() => {
        setSession((s) => ({
            ...s,
            connected: true,
            recording: true,
            status: "listening",
            startTime: Date.now(),
            elapsed: 0,
        }));
    }, []);

    const disconnect = useCallback(() => {
        setSession((s) => ({
            ...s,
            connected: false,
            recording: false,
            status: "disconnected",
        }));
    }, []);

    const setStatusAction = useCallback((status: SessionState["status"]) => {
        setSession((s) => ({
            ...s,
            status,
        }));
    }, []);

    const reset = useCallback(() => {
        setSession({
            connected: false,
            recording: false,
            status: "ready",
            startTime: null,
            elapsed: 0,
        });
    }, []);

    return (
        <SessionContext.Provider
            value={{
                session,
                formattedTime,
                connect,
                disconnect,
                setStatus: setStatusAction,
                reset,
            }}
        >
            {children}
        </SessionContext.Provider>
    );
}

export function useSession() {
    const context = useContext(SessionContext);
    if (!context) {
        throw new Error("useSession must be used within SessionProvider");
    }
    return context;
}
