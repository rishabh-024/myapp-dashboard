// src/components/StatusSelector.tsx
import { useAppDispatch, useAppSelector } from "../redux/hooks";
import { updateMemberStatus } from "../redux/slices/memberSlice";

/**
 * StatusSelector
 * - shows four buttons: Working, Break, Meeting, Offline
 * - only used for the current logged-in member (Member view)
 * - dispatches updateMemberStatus({ memberId, status })
 *
 * Usage: <StatusSelector memberId={member.id} currentStatus={member.status} />
 */

type Props = {
  memberId: string;
  currentStatus?: "Working" | "Break" | "Meeting" | "Offline" | undefined;
};

const STATUS_OPTIONS: Props["currentStatus"][] = ["Working", "Break", "Meeting", "Offline"];

export default function StatusSelector({ memberId, currentStatus }: Props) {
  const dispatch = useAppDispatch();
  const { currentRole, currentUserId } = useAppSelector((s) => s.role);

  // Only render if we're in member-role AND this is the logged-in user
  if (currentRole !== "member" || currentUserId !== memberId) return null;

  const handleClick = (status: Props["currentStatus"]) => {
    dispatch(updateMemberStatus({ memberId, status }));
  };

  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {STATUS_OPTIONS.map((s) => {
        const active = s === currentStatus;
        return (
          <button
            key={s}
            onClick={() => handleClick(s)}
            aria-pressed={active}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-shadow duration-150
              ${active
                ? "bg-indigo-600 text-white shadow-md ring-1 ring-indigo-400/30"
                : "bg-white/10 text-slate-900 dark:text-slate-200 border border-white/5 hover:bg-white/20"}
            `}
            title={`Set status: ${s}`}
          >
            {s}
          </button>
        );
      })}
    </div>
  );
}
