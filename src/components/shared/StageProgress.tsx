import React, { useMemo } from "react";
import { formatDuration } from "../utils";
import { usePipeline } from "../contexts/PipelineContext";

interface StageState {
    active: boolean;
    complete: boolean;
    time: string;
}

type StageColor = "cyan" | "purple" | "orange";

const StageProgress: React.FC = () => {
    const { currentTurn } = usePipeline();

    const stt: StageState = useMemo(() => ({
        active: !!currentTurn.sttStartTs && currentTurn.sttEndTs == null,
        complete: !!currentTurn.sttEndTs,
        time:
            currentTurn.sttEndTs != null && currentTurn.sttStartTs != null
                ? formatDuration(currentTurn.sttEndTs - currentTurn.sttStartTs)
                : currentTurn.sttStartTs != null
                    ? "..."
                    : "—",
    }), [currentTurn]);

    const agent: StageState = useMemo(() => ({
        active: !!currentTurn.agentStartTs && currentTurn.agentEndTs == null,
        complete: !!currentTurn.agentEndTs,
        time:
            currentTurn.agentEndTs != null && currentTurn.agentStartTs != null
                ? formatDuration(currentTurn.agentEndTs - currentTurn.agentStartTs)
                : currentTurn.agentStartTs != null
                    ? "..."
                    : "—",
    }), [currentTurn]);

    const tts: StageState = useMemo(() => ({
        active: !!currentTurn.ttsStartTs && currentTurn.ttsEndTs == null,
        complete: !!currentTurn.ttsEndTs,
        time:
            currentTurn.ttsEndTs != null && currentTurn.ttsStartTs != null
                ? formatDuration(currentTurn.ttsEndTs - currentTurn.ttsStartTs)
                : currentTurn.ttsStartTs != null
                    ? "..."
                    : "—",
    }), [currentTurn]);

    function stageClasses(state: StageState, color: StageColor): string {
        const colorMap = {
            cyan: {
                border: "border-cyan-400",
                active:
                    "bg-cyan-400/15 shadow-[0_0_16px_theme(colors.cyan.400/30)]",
            },
            purple: {
                border: "border-purple-500",
                active:
                    "bg-purple-500/15 shadow-[0_0_16px_theme(colors.purple.500/30)]",
            },
            orange: {
                border: "border-orange-500",
                active:
                    "bg-orange-500/15 shadow-[0_0_16px_theme(colors.orange.500/30)]",
            },
        };

        const c = colorMap[color];

        let classes = `w-13 h-13 rounded-xl flex items-center justify-center text-2xl
                   bg-[#252530] border-2 ${c.border} transition-all duration-300`;

        if (state.active) {
            classes += ` ${c.active} scale-105 animate-pulse`;
        } else if (state.complete) {
            classes += " opacity-70";
        }

        return classes;
    }

    return (
        <div className="flex items-center justify-center gap-4 py-4">
            {/* STT */}
            <div className="flex flex-col items-center gap-2.5">
                <div className={stageClasses(stt, "cyan")}>🎤</div>
                <div className="text-[11px] font-medium uppercase tracking-wider text-gray-500">
                    STT
                </div>
                <div className="font-mono text-xs text-gray-600">
                    {stt.time}
                </div>
            </div>

            <div className="text-gray-600 text-lg -mt-6">→</div>

            {/* Agent */}
            <div className="flex flex-col items-center gap-2.5">
                <div className={stageClasses(agent, "purple")}>🤖</div>
                <div className="text-[11px] font-medium uppercase tracking-wider text-gray-500">
                    Agent
                </div>
                <div className="font-mono text-xs text-gray-600">
                    {agent.time}
                </div>
            </div>

            <div className="text-gray-600 text-lg -mt-6">→</div>

            {/* TTS */}
            <div className="flex flex-col items-center gap-2.5">
                <div className={stageClasses(tts, "orange")}>🔊</div>
                <div className="text-[11px] font-medium uppercase tracking-wider text-gray-500">
                    TTS
                </div>
                <div className="font-mono text-xs text-gray-600">
                    {tts.time}
                </div>
            </div>
        </div>
    );
};

export default StageProgress;