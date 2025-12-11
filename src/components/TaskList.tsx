import { useAppSelector, useAppDispatch } from "../redux/hooks";
import {
  toggleTaskCompletion,
  removeTask,
  updateTaskProgress,
} from "../redux/slices/memberSlice";
import { Check, Trash2, User, ClipboardList, CalendarClock } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

/**
 * TaskList (a11y + confirm delete)
 * - Progress bar exposes ARIA attributes for screen readers
 * - Delete prompts a confirmation before dispatch
 */

const TaskItem = ({ task, dispatch }: { task: any; dispatch: any }) => {
  const isCompleted = task.completed || task.progress >= 100;

  // increment/decrement progress by delta (±10). We compute the new absolute value
  const changeProgress = (delta: number) => {
    const newProgress = Math.max(0, Math.min(100, (Number(task.progress) || 0) + delta));
    dispatch(
      updateTaskProgress({
        memberId: task.memberId,
        taskId: task.id,
        progress: newProgress,
      })
    );
  };

  const handleRemove = () => {
    // simple confirmation to avoid accidental deletes
    const ok = window.confirm("Are you sure you want to delete this task?");
    if (!ok) return;
    dispatch(removeTask({ memberId: task.memberId, taskId: task.id }));
  };

  return (
    <motion.li
      layout
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, height: 0, marginBottom: 0 }}
      className={`group relative flex items-center justify-between gap-4 p-3 rounded-xl border transition-all duration-300
        ${isCompleted
          ? "bg-white/40 dark:bg-slate-900/30 border-slate-200/40 dark:border-white/5 opacity-70"
          : "bg-white/60 dark:bg-slate-900/60 border-slate-200/20 dark:border-white/10 hover:border-indigo-500/30 hover:shadow-lg"
        }`}
    >
      <div className="flex items-center gap-3 overflow-hidden min-w-0">
        <button
          onClick={() => dispatch(toggleTaskCompletion({ memberId: task.memberId, taskId: task.id }))}
          className={`shrink-0 w-5 h-5 rounded-full border flex items-center justify-center transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white focus:ring-emerald-500
            ${isCompleted
              ? "bg-emerald-500 border-emerald-500 text-white shadow-[0_0_10px_rgba(16,185,129,0.2)]"
              : "border-slate-400 hover:border-emerald-400 bg-transparent text-slate-700 dark:text-slate-200"
            }`}
          aria-label={isCompleted ? "Mark as incomplete" : "Mark as complete"}
        >
          <Check className={`w-3 h-3 transition-transform ${isCompleted ? "scale-100" : "scale-0"}`} />
        </button>

        <div className="flex flex-col min-w-0">
          <div className="flex items-start justify-between gap-3">
            <span className={`text-sm font-medium transition-all duration-300 truncate ${isCompleted ? "text-slate-500 line-through decoration-slate-400" : "text-slate-900 dark:text-slate-100"}`}>
              {task.title}
            </span>

            {/* Progress % */}
            <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 ml-2 shrink-0" aria-hidden="true">
              {Math.round(task.progress ?? 0)}%
            </div>
          </div>

          <div className="flex items-center gap-2 mt-1">
            <div className="flex items-center gap-1 bg-white/20 px-1.5 py-0.5 rounded text-[10px] text-slate-600 dark:text-slate-300 border border-white/5">
              <User className="w-2.5 h-2.5" />
              <span className="truncate max-w-20">{task.memberName}</span>
            </div>

            <div className="hidden sm:flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400">
              <CalendarClock className="w-2.5 h-2.5" />
              <span>{task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "No due date"}</span>
            </div>
          </div>

          {/* Progress bar + +/- controls */}
          <div className="mt-3 flex items-center gap-3">
            <div className="flex items-center gap-2">
              <button
                onClick={() => changeProgress(-10)}
                className="px-2 py-1 rounded-lg border text-xs font-medium bg-white/10 hover:bg-white/20 focus:outline-none"
                aria-label={`Decrease ${task.title} progress by 10 percent`}
                title="-10%"
              >
                -10
              </button>

              <div
                className="w-40 h-2 rounded-full bg-white/20 overflow-hidden"
                role="progressbar"
                aria-label={`Progress for ${task.title}`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(task.progress ?? 0)}
              >
                <div
                  className="h-full rounded-full bg-emerald-400 transition-all duration-300"
                  style={{ width: `${Math.max(0, Math.min(100, task.progress ?? 0))}%` }}
                />
              </div>

              {/* hidden descriptive text for screen readers */}
              <span className="sr-only">{`${task.title} progress ${Math.round(task.progress ?? 0)} percent`}</span>

              <button
                onClick={() => changeProgress(10)}
                className="px-2 py-1 rounded-lg border text-xs font-medium bg-white/10 hover:bg-white/20 focus:outline-none"
                aria-label={`Increase ${task.title} progress by 10 percent`}
                title="+10%"
              >
                +10
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={handleRemove}
          className="opacity-0 group-hover:opacity-100 p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:text-rose-500 hover:bg-rose-500/10 transition-all duration-200 focus:opacity-100"
          aria-label="Delete task"
          title="Remove Task"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </motion.li>
  );
};

export default function TaskList() {
  const membersEntities = useAppSelector((s) => s.members.entities);
  const { currentRole, currentUserId } = useAppSelector((s) => s.role);
  const dispatch = useAppDispatch();

  // Build flattened task list with member context
  const allTasks = Object.values(membersEntities || {}).flatMap((m: any) =>
    (m.tasks || []).map((t: any) => ({ ...t, memberName: `${m.firstName} ${m.lastName || ""}`, memberId: m.id }))
  );

  // If role is 'member' show only tasks for currentUserId
  const tasks = currentRole === "member" && currentUserId
    ? allTasks.filter((t: any) => t.memberId === currentUserId)
    : allTasks;

  // sort: incomplete first (so active tasks show up before completed)
  const sortedTasks = [...tasks].sort((a: any, b: any) => Number(a.completed || (a.progress >= 100)) - Number(b.completed || (b.progress >= 100)));

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 uppercase tracking-wider flex items-center gap-2">
          <ClipboardList className="w-4 h-4 text-indigo-500" />
          Recent Activity
        </h3>
        <span className="text-xs text-slate-600 dark:text-slate-300 font-medium bg-white/20 dark:bg-white/5 px-2 py-1 rounded-full border border-white/5">
          {tasks.length} {tasks.length === 1 ? "task" : "tasks"}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar pr-2">
        {tasks.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="h-40 flex flex-col items-center justify-center text-center border-2 border-dashed border-slate-200/20 rounded-2xl bg-white/30 dark:bg-slate-900/30"
          >
            <div className="w-12 h-12 rounded-full bg-slate-200/40 dark:bg-slate-800/40 flex items-center justify-center mb-3">
              <ClipboardList className="w-6 h-6 text-slate-600 dark:text-slate-300" />
            </div>
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">All caught up!</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Assign a new task to get started.</p>
          </motion.div>
        ) : (
          <ul className="space-y-2 pb-4">
            <AnimatePresence initial={false} mode="popLayout">
              {sortedTasks.map((t: any) => (
                <TaskItem key={t.id} task={t} dispatch={dispatch} />
              ))}
            </AnimatePresence>
          </ul>
        )}
      </div>
    </div>
  );
}
