// src/pages/Dashboard.tsx
import { useEffect, useMemo, useState } from "react";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import MemberCard from "../components/MemberCard";
import TaskForm from "../components/TaskForm";
import TaskList from "../components/TaskList";
import StatusSelector from "../components/StatusSelector";
import { useAppDispatch, useAppSelector } from "../redux/hooks";
import { addMembers, membersSelectors } from "../redux/slices/memberSlice";
import type { Member as MemberType } from "../redux/slices/memberSlice";
import { useTheme } from "../context/ThemeContext";
import { setUser } from "../redux/slices/roleSlices";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip as ReTooltip,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import { motion } from "framer-motion";
import { Filter, Users, Activity, Coffee, Moon } from "lucide-react";

// Theme-aware colors for charts
const PALETTE = {
  Working: { dark: "#34d399", light: "#059669" },
  Meeting: { dark: "#fbbf24", light: "#d97706" },
  Break: { dark: "#60a5fa", light: "#2563eb" },
  Offline: { dark: "#94a3b8", light: "#64748b" },
  Unassigned: { dark: "#475569", light: "#94a3b8" },
};

function mapRandomUserToMember(u: any, idx: number): MemberType {
  const statuses = ["Working", "Meeting", "Break", "Offline"];
  const status = statuses[Math.floor(Math.random() * statuses.length)] as MemberType["status"];
  return {
    id: `ru_${u.login.uuid}`,
    firstName: u.name.first,
    lastName: u.name.last,
    email: u.email,
    status,
    tasks:
      Math.random() > 0.6
        ? [
            {
              id: `t_${Date.now().toString(36)}_${idx}`,
              title: ["Review PR", "Fix bug", "Design spec", "Write docs"][Math.floor(Math.random() * 4)],
              description: "",
              completed: Math.random() > 0.5,
              progress: Math.random() > 0.5 ? 100 : 0,
              dueDate: null,
            } as any,
          ]
        : [],
  } as MemberType;
}

export default function Dashboard() {
  const dispatch = useAppDispatch();
  const members = useAppSelector(membersSelectors.selectAll);
  const { isDark } = useTheme();

  // --- SAFE: read role state with defensive defaults to avoid runtime crash ---
  // This prevents "Cannot destructure property 'currentRole' of 'useAppSelector(...)' as it is undefined"
  const roleState = useAppSelector((s: any) => (s && s.role ? s.role : undefined));
  const currentRole = roleState?.currentRole ?? "lead";
  const currentUserId = roleState?.currentUserId ?? null;

  // local UI state
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | MemberType["status"] | "All">("All");
  const [onlyWithTasks, setOnlyWithTasks] = useState(false);
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(true);

  // Fetch sample users only if store is empty
  useEffect(() => {
    if (members && members.length > 0) return;
    (async () => {
      try {
        const res = await fetch("https://randomuser.me/api/?results=8&nat=us,gb,ca");
        const json = await res.json();
        const mapped = (json.results || []).map((u: any, i: number) => mapRandomUserToMember(u, i));
        dispatch(addMembers(mapped));
        // seed "logged-in" user so Member view has context
        dispatch(setUser(mapped[0].id));
      } catch (err) {
        console.error("Failed to fetch random users", err);
      }
    })();
  }, [dispatch, members.length]);

  const activeTasks = (m?: MemberType) => {
    if (!m || !m.tasks) return 0;
    return m.tasks.filter((t) => !t.completed).length;
  };

  const summary = useMemo(() => {
    const s: Record<string, number> = { Working: 0, Meeting: 0, Break: 0, Offline: 0 };
    (members || []).forEach((m) => {
      const st = m.status ?? "Offline";
      s[st] = (s[st] || 0) + 1;
    });
    return s;
  }, [members]);

  const pieData = useMemo(() => Object.entries(summary).map(([name, value]) => ({ name, value })), [summary]);

  const activityTrend = useMemo(() => {
    const points: any[] = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const label = d.toLocaleDateString(undefined, { weekday: "short" });
      points.push({
        date: label,
        Working: Math.max(0, Math.round((summary.Working || 0) + (Math.random() - 0.5) * 3)),
        Meeting: Math.max(0, Math.round((summary.Meeting || 0) + (Math.random() - 0.5) * 2)),
        Break: Math.max(0, Math.round((summary.Break || 0) + (Math.random() - 0.5) * 2)),
        Offline: Math.max(0, Math.round((summary.Offline || 0) + (Math.random() - 0.5) * 1)),
      });
    }
    return points;
  }, [summary]);

  const filteredMembers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (members || [])
      .filter((m) => {
        if (statusFilter !== "All" && m.status !== statusFilter) return false;
        if (onlyWithTasks && (!m.tasks || m.tasks.length === 0)) return false;
        if (q && !`${m.firstName} ${m.lastName || ""} ${m.email || ""}`.toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) => activeTasks(b) - activeTasks(a));
  }, [members, query, statusFilter, onlyWithTasks]);

  const containerClass =
    "p-5 rounded-2xl border transition-all duration-300 shadow-sm bg-white border-slate-200 dark:bg-slate-900/50 dark:backdrop-blur-md dark:border-white/5 dark:shadow-none";

  const getStatusColor = (status: string) => (isDark ? (PALETTE as any)[status]?.dark : (PALETTE as any)[status]?.light);

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-[#0f172a] text-slate-900 dark:text-slate-100 font-sans selection:bg-indigo-500/30 dark:selection:bg-indigo-500">
      <aside
        className={`
          shrink-0 h-full border-r border-slate-200 dark:border-white/5 bg-white/50 dark:bg-[#0f172a]/50 backdrop-blur-xl z-50 transition-all duration-300 ease-in-out
          ${isSidebarExpanded ? "w-[280px]" : "w-[88px]"}
        `}
      >
        <Sidebar isExpanded={isSidebarExpanded} toggleSidebar={() => setIsSidebarExpanded(!isSidebarExpanded)} />
      </aside>

      <main className="flex-1 w-0 h-full overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-8 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-white/10">
        <Header />

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          {/* Summary cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {Object.keys(summary).map((key) => {
              const count = (summary as any)[key];
              const color = getStatusColor(key) || "#888";
              return (
                <div key={key} className={`${containerClass} flex flex-col justify-between h-28 relative overflow-hidden group`}>
                  <div className="z-10">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-300">{key}</p>
                    <h3 className="text-3xl font-bold mt-1" style={{ color }}>
                      {count}
                    </h3>
                  </div>

                  <div className="absolute -right-2 -bottom-4 opacity-10 group-hover:opacity-20 transition-opacity transform rotate-12">
                    {key === "Working" && <Activity size={60} color={color} />}
                    {key === "Meeting" && <Users size={60} color={color} />}
                    {key === "Break" && <Coffee size={60} color={color} />}
                    {key === "Offline" && <Moon size={60} color={color} />}
                  </div>

                  <div className="h-1 w-full bg-slate-100 dark:bg-white/5 rounded-full mt-auto overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${members.length === 0 ? 0 : (count / members.length) * 100}%` }}
                      transition={{ duration: 1, delay: 0.2 }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Charts */}
          <div className="grid grid-cols-12 gap-6 mb-8">
            <div className={`col-span-12 xl:col-span-8 ${containerClass}`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Team Activity</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">7-day status distribution</p>
                </div>
              </div>

              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={activityTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={isDark ? "#ffffff10" : "#e2e8f0"} vertical={false} />
                    <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: isDark ? "#94a3b8" : "#64748b", fontSize: 11 }} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: isDark ? "#94a3b8" : "#64748b", fontSize: 11 }} />
                    <Tooltip contentStyle={{ backgroundColor: isDark ? "#0b1220" : "#ffffff", borderColor: isDark ? "#334155" : "#e2e8f0", borderRadius: 8, boxShadow: "0 6px 18px rgba(2,6,23,0.15)" }} itemStyle={{ color: isDark ? "#e2e8f0" : "#0b1220" }} />
                    <Line
                      type="monotone"
                      dataKey="Working"
                      stroke={getStatusColor("Working")}
                      strokeWidth={3}
                      dot={{ r: 4, strokeWidth: 0, stroke: getStatusColor("Working"), fill: isDark ? "#ffffff" : "#D3D3D3" }}
                      activeDot={{ r: 6, strokeWidth: 0, fill: isDark ? "#ffffff" : "#D3D3D3" }}
                    />
                    <Line
                      type="monotone"
                      dataKey="Meeting"
                      stroke={getStatusColor("Meeting")}
                      strokeWidth={3}
                      dot={{ r: 4, strokeWidth: 0, stroke: getStatusColor("Meeting"), fill: isDark ? "#ffffff" : "#D3D3D3" }}
                      activeDot={{ r: 6, strokeWidth: 0, fill: isDark ? "#ffffff" : "#D3D3D3" }}
                    />
                    <Line
                      type="monotone"
                      dataKey="Break"
                      stroke={getStatusColor("Break")}
                      strokeWidth={3}
                      dot={{ r: 4, strokeWidth: 0, stroke: getStatusColor("Break"), fill: isDark ? "#ffffff" : "#D3D3D3" }}
                      activeDot={{ r: 6, strokeWidth: 0, fill: isDark ? "#ffffff" : "#D3D3D3" }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className={`col-span-12 xl:col-span-4 ${containerClass} flex flex-col`}>
              <h3 className="text-lg font-semibold mb-2 text-slate-900 dark:text-white">Composition</h3>
              <div className="flex-1 flex flex-col justify-center items-center relative">
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={pieData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value" cornerRadius={6}>
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={getStatusColor(entry.name) || "#8884d8"} stroke="none" />
                      ))}
                    </Pie>
                    <ReTooltip />
                  </PieChart>
                </ResponsiveContainer>

                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-2xl font-bold">{members.length}</span>
                  <span className="text-xs text-slate-500 uppercase dark:text-slate-400">Members</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 mt-4">
                {Object.keys(summary).map((k) => (
                  <div key={k} className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="w-2 h-2 rounded-full" style={{ background: getStatusColor(k) }} />
                    <span>{k}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Team members + task area */}
          <div className="grid grid-cols-12 gap-6">
            <div className={`col-span-12 xl:col-span-7 ${containerClass} min-h-[500px]`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div className="flex items-center gap-3">
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Team Members</h3>
                  <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/10 text-xs font-bold text-slate-600 dark:text-slate-300">{filteredMembers.length}</span>
                </div>

                <div className="flex items-center gap-2">
                  <div className="relative">
                    <select
                      className="appearance-none pl-9 pr-8 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-white/10 focus:ring-2 focus:ring-indigo-500 outline-none transition-all cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700"
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value as any)}
                    >
                      <option value="All">All Status</option>
                      <option value="Working">Working</option>
                      <option value="Meeting">Meeting</option>
                      <option value="Break">Break</option>
                      <option value="Offline">Offline</option>
                    </select>
                    <Filter className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  </div>

                  <button
                    onClick={() => setOnlyWithTasks(!onlyWithTasks)}
                    className={`p-2 rounded-xl border transition-all ${onlyWithTasks ? "bg-indigo-50 border-indigo-200 text-indigo-600 dark:bg-indigo-500/20 dark:border-indigo-500/50 dark:text-indigo-300" : "bg-slate-50 border-slate-200 text-slate-400 dark:bg-slate-800 dark:border-white/10 hover:dark:bg-slate-700"}`}
                    title="Show only with tasks"
                  >
                    <Activity className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredMembers.length === 0 ? (
                  <div className="col-span-full py-12 flex flex-col items-center justify-center text-center opacity-50">
                    <Users className="w-12 h-12 mb-3 text-slate-400" />
                    <p className="text-sm">No members found matching filters.</p>
                  </div>
                ) : (
                  filteredMembers.map((m) => (
                    <div key={m.id} className="transform transition-all duration-300 hover:scale-[1.01]">
                      <MemberCard member={m} />
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="col-span-12 xl:col-span-5 space-y-6">
              <div className={`${containerClass} bg-linear-to-br from-white to-slate-50 dark:from-slate-900/50 dark:to-slate-900/30`}>
                {currentRole === "member" ? (
                  // Lead: full task creation form
                  <TaskForm />
                ) : (
                  // Member: compact "Your tasks" + StatusSelector (only visible for currentUserId)
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Your tasks</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Tasks assigned to you</p>
                      </div>

                      {/* Optional small badge indicating role */}
                      <div className="text-xs px-2 py-1 rounded-full bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300">Member View</div>
                    </div>

                    {/* StatusSelector will only render if currentUserId matches the card's memberId internally */}
                    {currentUserId ? <StatusSelector memberId={currentUserId} currentStatus={members.find(m => m.id === currentUserId)?.status} /> : null}
                  </div>
                )}
              </div>

              <div className={`${containerClass} min-h-[300px] flex flex-col`}>
                <TaskList />
              </div>
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
