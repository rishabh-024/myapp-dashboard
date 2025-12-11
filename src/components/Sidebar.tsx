// /src/components/Sidebar.tsx
import { useState } from "react";
import { 
  Home, 
  Users, 
  CheckSquare, 
  Settings, 
  LogOut, 
  ChevronRight, 
  PanelLeft 
} from "lucide-react";

interface SidebarProps {
  isExpanded: boolean;
  toggleSidebar: () => void;
}

const NavItem = ({ 
  icon: Icon, 
  label, 
  isActive = false, 
  isDanger = false, 
  isExpanded, 
  onClick 
}: { 
  icon: any, 
  label: string, 
  isActive?: boolean, 
  isDanger?: boolean, 
  isExpanded: boolean,
  onClick?: () => void
}) => {
  return (
    <div 
      onClick={onClick}
      className={`
        group relative flex items-center gap-3 px-3 py-3 rounded-xl cursor-pointer transition-all duration-300 ease-out
        border border-transparent select-none
        ${isActive 
          ? "bg-linear-to-r from-indigo-500/10 to-blue-500/5 border-indigo-500/30 text-slate-900 dark:text-white shadow-sm" 
          : "text-slate-600 dark:text-slate-300 hover:bg-white/5 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white hover:border-white/5"
        }
        ${isDanger ? "hover:text-rose-400 hover:bg-rose-500/10" : ""}
      `}
      title={!isExpanded ? label : ""}
    >
      {isActive && (
        <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-indigo-500 rounded-r-full" />
      )}

      {/* Icon Wrapper - Centers icon when collapsed */}
      <div className={`flex items-center justify-center transition-all duration-300 ${!isExpanded ? "w-full" : ""}`}>
        <Icon className={`w-5 h-5 transition-transform duration-300 group-hover:scale-110 ${isActive ? "text-indigo-500" : ""}`} />
      </div>

      {/* Label - Hides when collapsed */}
      <span className={`
        font-medium text-sm tracking-wide whitespace-nowrap transition-all duration-300 overflow-hidden
        ${isExpanded ? "w-auto opacity-100 ml-0" : "w-0 opacity-0 ml-0"}
      `}>
        {label}
      </span>

      {/* Chevron - Only visible when expanded and not active/danger */}
      {!isActive && !isDanger && isExpanded && (
        <ChevronRight className="w-3 h-3 ml-auto opacity-0 -translate-x-2 transition-all duration-300 group-hover:opacity-50 group-hover:translate-x-0" />
      )}
    </div>
  );
};

export default function Sidebar({ isExpanded, toggleSidebar }: SidebarProps) {
  const [activeItem, setActiveItem] = useState("Home");

  return (
    <nav 
      aria-label="Main Navigation" 
      className="relative h-full flex flex-col justify-between p-4"
    >
      <div className="flex flex-col gap-6">
        
        {/* Profile Section */}
        <div className="relative group">
           {isExpanded && <div className="absolute inset-0 bg-linear-to-r from-indigo-500 to-purple-600 rounded-2xl blur opacity-10 group-hover:opacity-30 transition-opacity duration-500" />}
           
           <div className={`
             relative flex items-center gap-3 p-3 rounded-2xl border border-white/5 bg-white/70 dark:bg-slate-900/60 backdrop-blur-xl shadow-sm transition-all duration-300
             ${!isExpanded ? "justify-center bg-transparent border-transparent shadow-none" : ""}
           `}>
            {/* Avatar */}
            <div className="relative shrink-0 transition-transform duration-300 hover:scale-105">
              <div className="w-10 h-10 rounded-full bg-linear-to-br from-indigo-500 to-emerald-400 flex items-center justify-center text-xs font-bold text-white shadow-inner border border-white/20">
                RG
              </div>
              <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full"></div>
            </div>
            
            {/* User Info */}
            <div className={`flex flex-col overflow-hidden transition-all duration-300 ${isExpanded ? "opacity-100 w-auto ml-1" : "opacity-0 w-0 hidden"}`}>
              <span className="font-semibold text-sm text-slate-900 dark:text-white truncate">Rishabh Giri</span>
              <span className="text-xs text-indigo-600 dark:text-indigo-200 font-medium whitespace-nowrap">Product Owner</span>
            </div>

            {/* Panel Toggle Button (Absolute position when expanded) */}
             <button 
                onClick={toggleSidebar}
                className={`
                   text-slate-400 hover:text-indigo-500 transition-colors
                   ${isExpanded ? "absolute right-3" : "hidden"}
                `}
             >
                <PanelLeft className="w-4 h-4" />
             </button>
          </div>

          {/* Centered Toggle Button when Collapsed */}
          {!isExpanded && (
            <button 
                onClick={toggleSidebar}
                className="mt-4 w-full flex justify-center text-slate-400 hover:text-indigo-500 transition-colors"
             >
                <PanelLeft className="w-5 h-5 rotate-180" />
             </button>
          )}
        </div>

        {/* Menu Items */}
        <div className="flex flex-col gap-2">
          <div className={`px-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1 transition-opacity duration-300 ${isExpanded ? "opacity-100" : "opacity-0 text-center"}`}>
            {isExpanded ? "Menu" : "-"}
          </div>
          <NavItem icon={Home} label="Home" isExpanded={isExpanded} isActive={activeItem === "Home"} onClick={() => setActiveItem("Home")} />
          <NavItem icon={Users} label="Members" isExpanded={isExpanded} isActive={activeItem === "Members"} onClick={() => setActiveItem("Members")} />
          <NavItem icon={CheckSquare} label="Tasks" isExpanded={isExpanded} isActive={activeItem === "Tasks"} onClick={() => setActiveItem("Tasks")} />
        </div>
      </div>

      {/* System Footer */}
      <div className="flex flex-col gap-2">
        <div className="w-full h-px bg-linear-to-r from-transparent via-white/10 to-transparent my-2" />
        <div className={`px-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1 transition-opacity duration-300 ${isExpanded ? "opacity-100" : "opacity-0 text-center"}`}>
            {isExpanded ? "System" : "-"}
        </div>

        <NavItem icon={Settings} label="Settings" isExpanded={isExpanded} isActive={activeItem === "Settings"} onClick={() => setActiveItem("Settings")} />
        <NavItem icon={LogOut} label="Sign Out" isDanger={true} isExpanded={isExpanded} />

        {/* Version Info */}
        <div className={`
          mt-4 px-3 py-2 text-[10px] text-slate-700 dark:text-slate-300 font-medium text-center border border-white/5 rounded-lg bg-white/3 dark:bg-white/2 overflow-hidden transition-all duration-300
          ${isExpanded ? "opacity-100 max-h-20" : "opacity-0 max-h-0 py-0 border-0"}
        `}>
          v1.0.0 <br />
          <span className="opacity-70">Made By Rishabh</span>
        </div>
      </div>
    </nav>
  );
}