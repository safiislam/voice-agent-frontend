import React, { createContext, useContext, useState, useCallback } from "react";
import type { ActivityItem, LogEntry } from "../lib/types";

interface ActivityContextType {
    activities: ActivityItem[];
    logs: LogEntry[];
    addActivity: (
        type: ActivityItem["type"],
        label: string,
        text: string,
        args?: Record<string, unknown>
    ) => void;
    clearActivities: () => void;
    logMessage: (message: string) => void;
    clearLogs: () => void;
}

const ActivityContext = createContext<ActivityContextType | undefined>(undefined);

export function ActivityProvider({ children }: { children: React.ReactNode }) {
    const [activities, setActivities] = useState<ActivityItem[]>([]);
    const [logs, setLogs] = useState<LogEntry[]>([]);

    const addActivity = useCallback(
        (
            type: ActivityItem["type"],
            label: string,
            text: string,
            args?: Record<string, unknown>
        ) => {
            setActivities((items) => {
                const newId = items.length + 1;
                const item: ActivityItem = {
                    id: `activity-${newId}`,
                    type,
                    label,
                    text,
                    args,
                    timestamp: new Date(),
                };
                return [item, ...items].slice(0, 50); // Keep max 50 items
            });
        },
        []
    );

    const clearActivities = useCallback(() => {
        setActivities([]);
    }, []);

    const logMessage = useCallback((message: string) => {
        setLogs((entries) => {
            const newId = entries.length + 1;
            const entry: LogEntry = {
                id: `log-${newId}`,
                message,
                timestamp: new Date(),
            };
            return [...entries, entry].slice(-100); // Keep max 100 entries
        });
    }, []);

    const clearLogs = useCallback(() => {
        setLogs([]);
    }, []);

    return (
        <ActivityContext.Provider
            value={{
                activities,
                logs,
                addActivity,
                clearActivities,
                logMessage,
                clearLogs,
            }}
        >
            {children}
        </ActivityContext.Provider>
    );
}

export function useActivity() {
    const context = useContext(ActivityContext);
    if (!context) {
        throw new Error("useActivity must be used within ActivityProvider");
    }
    return context;
}
