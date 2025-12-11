import React, { useState } from "react";
import { useAppDispatch, useAppSelector } from "../redux/hooks";
import { membersSelectors } from "../redux/slices/memberSlice";
import { Plus, User, Type, FileText, ClipboardPlus, Loader2, Calendar } from "lucide-react";
import { motion } from "framer-motion";
import { assignTask } from "../redux/slices/memberSlice";

/**
 * TaskForm (accessible)
 * - Create button has aria-label and aria-disabled
 * - Title required (button disabled until title present) — preserved
 * - Kept original styling and behavior.
 */

function TaskForm() {
  const dispatch = useAppDispatch();
  const members = useAppSelector(membersSelectors.selectAll);

  const [memberId, setMemberId] = useState<string>(""); // "" means unassigned
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [dueDate, setDueDate] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Helper to manage focus states for specific fields to light up icons
  const [focusedField, setFocusedField] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;

    setIsSubmitting(true);

    // simulate a tiny delay for UX
    setTimeout(() => {
      // Dispatch in the shape your slice expects.
      // The memberId is either a real id or empty string (means unassigned).
      dispatch(
        assignTask({
          memberId: memberId || "", // keep unassigned as empty string if that's how slice handles it
          title: title.trim(),
          description: desc.trim(),
          dueDate: dueDate || undefined,
        })
      );

      setTitle("");
      setDesc("");
      // keep memberId (so you can assign multiple tasks to same person quickly)
      setDueDate("");
      setIsSubmitting(false);
    }, 350);
  }

  return (
    <div className="h-full flex flex-col">
      {/* Card Header */}
      <div className="mb-5">
        <div className="text-lg font-semibold flex items-center gap-2">
          <ClipboardPlus className="w-4 h-4 text-indigo-500 dark:text-indigo-300" />
          <h3 className="text-slate-900 dark:text-white">
            Assign Task
          </h3>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Create a new assignment for your team.
        </p>
      </div>


      <form onSubmit={handleSubmit} className="flex-1 flex flex-col gap-5" aria-label="Assign task form">
        {/* Select: Member */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-400 ml-1">Assign to</label>
          <div
            className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl bg-slate-200/50 dark:bg-slate-900/50 border transition-all duration-300
              ${focusedField === "member" ? "border-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.15)] ring-1 ring-indigo-500/20" : "border-white/10 hover:border-white/20"}
            `}
          >
            <User className={`w-4 h-4 transition-colors ${focusedField === "member" ? "text-indigo-400" : "text-slate-500"}`} />
            <select
              value={memberId}
              onChange={(e) => setMemberId(e.target.value)}
              onFocus={() => setFocusedField("member")}
              onBlur={() => setFocusedField(null)}
              className="w-full bg-transparent outline-none text-sm text-slate-200 placeholder:text-slate-500"
              aria-label="Assign task to member"
            >
              <option value="">Unassigned</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.firstName} {m.lastName || ""}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Input Group: Title */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-400 ml-1">
            Task Title <span className="text-rose-500">*</span>
          </label>
          <div
            className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl bg-slate-200/50 dark:bg-slate-900/50 border transition-all duration-300
              ${focusedField === "title" ? "border-indigo-500/50 shadow-[0_0_15px_rgba(99,102,241,0.15)] ring-1 ring-indigo-500/20" : "border-white/10 hover:border-white/20"}
            `}
          >
            <Type className={`w-4 h-4 transition-colors ${focusedField === "title" ? "text-indigo-400" : "text-slate-500"}`} />
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onFocus={() => setFocusedField("title")}
              onBlur={() => setFocusedField(null)}
              placeholder="e.g. Design Homepage Hero"
              className="w-full bg-transparent outline-none text-sm text-slate-200 placeholder:text-slate-500 font-medium"
              required
              aria-required="true"
            />
          </div>
        </div>

        {/* Input Group: Description */}
        <div className="space-y-1.5 flex-1">
          <label className="text-xs font-medium text-slate-400 ml-1">Description</label>
          <div
            className={`h-full group flex items-start gap-3 px-3 py-3 rounded-xl bg-slate-200/50 dark:bg-slate-900/50 border transition-all duration-300
              ${focusedField === "desc" ? "border-indigo-500/50 shadow-[0_0_15px_rgba(99,102,241,0.15)] ring-1 ring-indigo-500/20" : "border-white/10 hover:border-white/20"}
            `}
          >
            <FileText className={`w-4 h-4 mt-0.5 transition-colors ${focusedField === "desc" ? "text-indigo-400" : "text-slate-500"}`} />
            <textarea
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              onFocus={() => setFocusedField("desc")}
              onBlur={() => setFocusedField(null)}
              rows={4}
              placeholder="Add technical details, deadlines, or constraints..."
              className="w-full h-full bg-transparent outline-none text-sm text-slate-200 placeholder:text-slate-500 resize-none leading-relaxed custom-scrollbar"
              aria-label="Task description"
            />
          </div>
        </div>

        {/* Due date row */}
        <div className="flex items-center gap-3">
          <div className="w-full">
            <label className="text-xs font-medium text-slate-400 ml-1">Due date (optional)</label>
            <div
              className={`group mt-1 flex items-center gap-3 px-3 py-2.5 rounded-xl bg-slate-200/50 dark:bg-slate-900/50 border transition-all duration-300
                ${focusedField === "due" ? "border-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.15)] ring-1 ring-indigo-500/20" : "border-white/10 hover:border-white/20"}
              `}
            >
              <Calendar className={`w-4 h-4 transition-colors ${focusedField === "due" ? "text-indigo-400" : "text-slate-500"}`} />
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                onFocus={() => setFocusedField("due")}
                onBlur={() => setFocusedField(null)}
                className="w-full bg-transparent outline-none text-sm text-slate-200 placeholder:text-slate-500"
                aria-label="Due date"
              />
            </div>
          </div>
        </div>

        {/* Action Button */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          type="submit"
          disabled={isSubmitting || !title.trim()}
          aria-label="Create task"
          aria-disabled={isSubmitting || !title.trim()}
          className={`relative w-full overflow-hidden rounded-xl py-3 px-4 
            flex items-center justify-center gap-2 
            font-medium text-white shadow-lg shadow-indigo-500/20
            transition-all duration-300
            ${!title.trim() ? "bg-violet-600 via-purple-500 text-slate-500 cursor-not-allowed border border-white/5" : "bg-linear-to-r from-indigo-600 to-violet-600 hover:shadow-indigo-500/40 border border-indigo-500/30"}
          `}
        >
          {isSubmitting ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <>
              <Plus className="w-4 h-4" />
              <span>Create Task</span>
            </>
          )}
        </motion.button>
      </form>
    </div>
  );
}

export default TaskForm;
