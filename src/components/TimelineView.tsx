import React from "react";
import { Clock, CheckCircle2, Calendar, CheckSquare, Square } from "lucide-react";
import { PrepTimelineStep } from "../types";

interface TimelineViewProps {
  timeline: PrepTimelineStep[];
}

export const TimelineView: React.FC<TimelineViewProps> = ({ timeline }) => {
  const [completedTasks, setCompletedTasks] = React.useState<Record<string, boolean>>({});

  const toggleTask = (key: string) => {
    setCompletedTasks((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const totalTasks = timeline.reduce((acc, step) => acc + step.tasks.length, 0);
  const completedCount = Object.values(completedTasks).filter(Boolean).length;
  const progressPercent = totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0;

  return (
    <div className="bg-slate-850 border border-slate-750 rounded-2xl p-4 sm:p-5 text-white shadow-xl">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-750">
        <div className="flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-amber-500/15 text-amber-400">
            <Clock className="w-4 h-4" />
          </span>
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-100">Host Prep & Shopping Timeline</h3>
            <p className="text-[11px] text-slate-400">Step-by-step roadmap to eliminate day-of host stress.</p>
          </div>
        </div>

        <div className="text-right">
          <div className="text-xs font-bold text-amber-300">
            {completedCount}/{totalTasks} done ({progressPercent}%)
          </div>
        </div>
      </div>

      {/* Timeline Steps */}
      <div className="mt-4 space-y-4">
        {timeline.map((step, stepIdx) => (
          <div key={stepIdx} className="relative pl-6 sm:pl-8 border-l-2 border-slate-750 pb-2 last:border-l-transparent last:pb-0">
            {/* Timeline node */}
            <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-slate-900 border-2 border-amber-400 flex items-center justify-center" />

            <div className="bg-slate-900/70 border border-slate-750/80 rounded-xl p-3">
              <span className="text-xs font-bold text-amber-300 uppercase tracking-wider block mb-2">
                {step.timeframe}
              </span>

              <div className="space-y-2">
                {step.tasks.map((task, taskIdx) => {
                  const taskKey = `${stepIdx}-${taskIdx}`;
                  const isDone = Boolean(completedTasks[taskKey]);

                  return (
                    <button
                      key={taskIdx}
                      type="button"
                      onClick={() => toggleTask(taskKey)}
                      className={`w-full text-left flex items-start gap-2.5 p-1.5 rounded-lg text-xs transition ${
                        isDone
                          ? "text-slate-500 line-through bg-slate-950/40"
                          : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                      }`}
                    >
                      <span className="mt-0.5 shrink-0 text-amber-400">
                        {isDone ? <CheckSquare className="w-3.5 h-3.5" /> : <Square className="w-3.5 h-3.5" />}
                      </span>
                      <span className="leading-relaxed">{task}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
