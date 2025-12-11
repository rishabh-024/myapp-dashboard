// /src/components/MemberCard.tsx
import { memo } from "react";
import type { Member } from "../redux/slices/memberSlice";
import { motion } from "framer-motion";
import { Mail, MoreHorizontal, CheckCircle2, Clock, Coffee, WifiOff } from "lucide-react";
import StatusSelector from "./StatusSelector";
type Props = { member: Member };

const getStatusStyle = (status: string = "Offline") => {
  const s = status.toLowerCase();
  if (s.includes("work") || s.includes("online")) 
    return { color: "text-emerald-600", bg: "bg-emerald-50/40", border: "border-emerald-200", icon: CheckCircle2 };
  if (s.includes("meet") || s.includes("busy")) 
    return { color: "text-amber-500", bg: "bg-amber-50/40", border: "border-amber-200", icon: Clock };
  if (s.includes("break")) 
    return { color: "text-sky-500", bg: "bg-sky-50/40", border: "border-sky-200", icon: Coffee };
  return { color: "text-slate-500", bg: "bg-slate-50/30", border: "border-slate-200", icon: WifiOff };
};

function MemberCardInner({ member }: Props) {
  const { color, bg, border, icon: StatusIcon } = getStatusStyle(member.status);
  const initials = member.firstName?.[0] ?? "?";
  const fullName = `${member.firstName} ${member.lastName}`;

  return (
    <article 
      className="group relative p-4 rounded-2xl bg-white/60 dark:bg-slate-900/40 backdrop-blur border border-slate-200 dark:border-white/5 hover:border-indigo-500/30 hover:bg-slate-50/60 dark:hover:bg-slate-800/60 transition-all duration-300 overflow-hidden" 
      aria-labelledby={`member-${member.id}`}
    >
      <div className="absolute inset-0 bg-linear-to-br from-indigo-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

      <div className="relative flex items-start gap-4">
        <div className="relative">
          <div className="w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold text-white shadow-lg bg-linear-to-br from-indigo-600 to-purple-600 ring-2 ring-white/5 group-hover:ring-indigo-500/40 transition-all">
            {initials}
          </div>
          <div className={`absolute -bottom-1 -right-1 p-0.5 rounded-full bg-white dark:bg-[#0f172a]`}>
             <div className={`w-3 h-3 rounded-full border-2 dark:border-white border-gray-600 ${color.replace('text-', 'bg-')}`}></div>
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start">
            <div>
              <h4 id={`member-${member.id}`} className="font-semibold text-slate-900 dark:text-slate-100 truncate pr-2">
                {fullName}
              </h4>
              <div className="flex items-center gap-1.5 mt-0.5">
                <Mail className="w-3 h-3 text-slate-400" />
                <span className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[140px]">{member.email}</span>
              </div>
            </div>
            
            <button className="opacity-0 group-hover:opacity-100 p-1 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-opacity">
              <MoreHorizontal className="w-4 h-4" />
            </button>
          </div>

          <div className={`mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border ${bg} ${border}`}>
            <StatusIcon className={`w-3 h-3 ${color}`} />
            <span className={`text-[10px] font-medium uppercase tracking-wide ${color}`}>
              {member.status || "Offline"}
            </span>
          </div>
          <StatusSelector memberId={member.id} currentStatus={member.status} />
        </div>
      </div>

      <div className="h-px w-full bg-slate-200/20 dark:bg-white/5 my-4" />

      <div className="relative">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Active Tasks</span>
          <span className="text-xs font-bold text-indigo-600 dark:text-indigo-300 bg-indigo-100/30 px-2 py-0.5 rounded-full border border-indigo-200 dark:border-indigo-400/20">
            {member.tasks?.length ?? 0}
          </span>
        </div>

        {member.tasks?.length ? (
          <div className="flex flex-wrap gap-2">
            {member.tasks.slice(0, 3).map((t) => (
              <div 
                key={t.id} 
                className="text-xs text-slate-700 dark:text-slate-100 px-2.5 py-1.5 rounded-lg bg-slate-50/60 dark:bg-white/5 border border-slate-200/60 dark:border-white/5 hover:bg-slate-100/70 dark:hover:bg-white/10 transition-colors cursor-default"
                title={t.title}
              >
                {t.title.length > 20 ? t.title.substring(0, 20) + "..." : t.title}
              </div>
            ))}
            {(member.tasks.length > 3) && (
              <span className="text-[10px] text-slate-500 flex items-center px-1">
                +{member.tasks.length - 3} more
              </span>
            )}
          </div>
        ) : (
          <div className="text-xs text-slate-500 italic py-1">No active tasks assigned</div>
        )}
      </div>
    </article>
  );
}

export default memo(function MemberCard(props: Props) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4, scale: 1.01 }} 
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
    >
      <MemberCardInner {...props} />
    </motion.div>
  );
});
