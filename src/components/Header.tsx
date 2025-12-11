// src/components/Header.tsx
import { useState } from "react";
import {
  Sun,
  Moon,
  Bell,
  Search,
  Command,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";
import { motion } from "framer-motion";
import { useTheme } from "../context/ThemeContext";
import { useAppSelector, useAppDispatch } from "../redux/hooks";
import { switchRole, setUser } from "../redux/slices/roleSlices";
import { membersSelectors } from "../redux/slices/memberSlice";

export default function Header() {
  const dispatch = useAppDispatch();
  const { currentRole, currentUserId } = useAppSelector((s) => s.role);

  // members array (used to choose a sensible default user)
  const members = useAppSelector(membersSelectors.selectAll);

  const { theme, toggleTheme } = useTheme();
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  // When user toggles role: switch role and ensure currentUserId is set when entering member role
  const handleRoleToggle = () => {
    const nextRole = currentRole === "lead" ? "member" : "lead";
    dispatch(switchRole(nextRole));

    // If switching to member and we don't have a currentUserId, pick first seeded member if available
    if (nextRole === "member" && !currentUserId && members && members.length > 0) {
      dispatch(setUser(members[0].id));
    }
  };

  // When tester chooses a "you" user from the dropdown
  const handleSelectUser = (userId: string) => {
    dispatch(setUser(userId));
  };

  return (
    <header className="sticky top-0 z-40 w-full px-6 py-4 flex items-center justify-between gap-4 transition-all duration-300 backdrop-blur-sm">
      {/* Left: Title */}
      <div className="flex flex-col gap-0.5">
        <motion.div
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.28 }}
          className="flex items-center gap-2"
        >
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
            MyApp Dashboard
          </h1>
          <span className="px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-amber-50 text-indigo-700 dark:text-gray-800 text-[10px] font-bold border border-indigo-100 dark:border-indigo-50">
            BETA
          </span>
        </motion.div>
        <span className="text-xs text-slate-500 dark:text-slate-300 font-medium">
          Team overview & project tracking
        </span>
      </div>

      {/* Center: Search */}
      <div
        className={`hidden md:flex items-center gap-2 w-full max-w-md 
        bg-slate-200 dark:bg-slate-800/60 backdrop-blur rounded-xl px-3 py-2.5 
          border transition-all duration-300
          ${isSearchFocused ? "border-indigo-500/40 shadow-[0_6px_20px_rgba(99,102,241,0.08)]" : "border-transparent hover:border-white/10"}
      `}
      >
        <Search
          className={`w-4 h-4 transition-colors ${isSearchFocused ? "text-indigo-500" : "text-slate-900 dark:text-slate-500"}`}
        />
        <input
          type="text"
          placeholder="Search members, tasks..."
          onFocus={() => setIsSearchFocused(true)}
          onBlur={() => setIsSearchFocused(false)}
          className="bg-transparent outline-none text-sm w-full text-slate-900 dark:text-slate-100 placeholder:text-slate-900 dark:placeholder:text-slate-500"
        />
        <div className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-100/50 dark:bg-white/3 border border-white/5 text-[10px] text-slate-500">
          <Command className="w-3 h-3" />
          <span>K</span>
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-4">
        {/* When in member role show a small user-select dropdown so QA can pick which seeded member is "you" */}
        {currentRole === "member" ? (
          <div className="flex items-center gap-2 mr-2">
            <label className="text-xs text-slate-500 dark:text-slate-400 mr-1">You:</label>
            <select
              value={currentUserId ?? ""}
              onChange={(e) => handleSelectUser(e.target.value)}
              className="text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-white/10 rounded-md px-2 py-1 outline-none"
              aria-label="Select current user"
            >
              {members.length === 0 ? (
                <option value="">No users</option>
              ) : (
                <>
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.firstName} {m.lastName ?? ""}
                    </option>
                  ))}
                </>
              )}
            </select>
          </div>
        ) : null}

        {/* label on right side */}
        <span
          className="
            ml-auto text-xs font-semibold tracking-wide
            px-2 py-0.5 rounded-md
            backdrop-blur-md 
            bg-white/20 dark:bg-white/10
            text-slate-700 dark:text-slate-300
            border border-white/30 dark:border-white/10
            shadow-sm
          "
        >
          {currentRole === "lead" ? "MEMBER" : "LEAD"}
        </span>

        <div className="h-6 w-px bg-slate-200/20 mx-1 hidden sm:block" />

        <div className="flex items-center gap-3">
          <button
            aria-label="Notifications"
            className="group relative p-2.5 rounded-xl hover:bg-slate-100/20 dark:hover:bg-white/5 text-slate-600 dark:text-slate-300 transition-all duration-200 border border-transparent hover:border-white/5"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-2 right-2 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-500 opacity-60"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500 border-2 border-white/10"></span>
            </span>
          </button>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2.5 rounded-xl hover:bg-slate-100/20 dark:hover:bg-white/5 text-slate-600 dark:text-slate-300 transition-all duration-200 border border-transparent hover:border-white/5"
            aria-pressed={theme === "dark"}
            aria-label="Toggle theme"
          >
            <motion.div initial={false} animate={{ rotate: theme === "dark" ? 0 : 360 }} transition={{ duration: 0.45 }}>
              {theme === "dark" ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </motion.div>
          </button>

          <button
            onClick={() => handleRoleToggle()}
            className="
              relative flex items-center gap-2 px-3 py-2
              w-20 h-9 rounded-full
              bg-slate-300 dark:bg-slate-700
              transition-colors duration-300
            "
            title="Toggle role (Lead <-> Member)"
          >
            {/* sliding knob */}
            <span
              className={`
                absolute top-1 left-1 h-7 w-7 rounded-full
                bg-white dark:bg-slate-900 shadow-md
                flex items-center justify-center
                transition-transform duration-300
                ${currentRole === "lead" ? "translate-x-0" : "translate-x-11"}
              `}
            >
              {currentRole === "lead" ? (
                <ToggleLeft className="w-4 h-4 text-indigo-600 transition-all duration-300" />
              ) : (
                <ToggleRight className="w-4 h-4 text-emerald-600 transition-all duration-300" />
              )}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
