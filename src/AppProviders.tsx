
import type React from "react";
import { ActivityProvider } from "./components/contexts/ActivityContext";
import { PipelineProvider } from "./components/contexts/PipelineContext";
import { SessionProvider } from "./components/contexts/SessionContext";

/**
 * Main App wrapper that provides all context providers
 * 
 * Wrap your entire app with these providers at the top level.
 * This ensures all child components have access to the context hooks.
 */
export function AppProvider({ children }: { children: React.ReactNode }) {
    return (
        <SessionProvider>
            <PipelineProvider>
                <ActivityProvider>
                    {/* Your app content goes here */}
                    <div>
                        {children}
                    </div>
                </ActivityProvider>
            </PipelineProvider>
        </SessionProvider>
    );
}
