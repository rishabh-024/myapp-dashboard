// src/redux/slices/memberSlice.ts
import { createSlice, createEntityAdapter } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "../store";
import { nanoid } from "nanoid";

export type Task = {
  id: string;
  title: string;
  description?: string;
  dueDate?: string | null;
  progress: number;
  completed: boolean;
};

export type Member = {
  id: string;
  firstName: string;
  lastName?: string;
  email?: string;
  status?: "Working" | "Break" | "Meeting" | "Offline";
  tasks?: Task[];
};

// Use entity adapter so we can easily export selectors returning arrays, by-id, etc.
const membersAdapter = createEntityAdapter<Member>({
  sortComparer: (a, b) => a.firstName.localeCompare(b.firstName),
});

// Align initialState with adapter shape (ids + entities)
const initialState = membersAdapter.getInitialState();

const membersSlice = createSlice({
  name: "members",
  initialState,
  reducers: {
    // replace whole set of members (useful for initial load)
    addMembers(state, action: PayloadAction<Member[]>) {
      membersAdapter.setAll(state, action.payload);
    },
    assignTask(
      state,
      action: PayloadAction<{ memberId: string; title: string; description?: string; dueDate?: string }>
    ) {
      const { memberId, title, description, dueDate } = action.payload;
      const member = state.entities[memberId];
      if (!member) return;
      if (!member.tasks) member.tasks = [];
      const t: Task = {
        id: nanoid(),
        title,
        description: description ?? "",
        dueDate: dueDate ?? null,
        progress: 0,
        completed: false,
      };
      member.tasks.unshift(t);
    },

    /**
     * updateTaskProgress
     * Backwards compatible:
     * - If payload contains { delta }, we increment/decrement by delta (old behavior).
     * - If payload contains { progress }, we set absolute progress to that value (new behavior).
     * Always clamps to [0,100] and toggles completed when >=100.
     *
     * Payload shape examples:
     * { memberId, taskId, delta: 10 }
     * { memberId, taskId, progress: 70 }
     */
    updateTaskProgress(
      state,
      action: PayloadAction<{ memberId: string; taskId: string; delta?: number; progress?: number }>
    ) {
      const { memberId, taskId } = action.payload;
      const member = state.entities[memberId];
      if (!member || !member.tasks) return;
      const task = member.tasks.find((t) => t.id === taskId);
      if (!task) return;

      if (typeof action.payload.progress === "number") {
        // absolute set
        const p = Math.round(action.payload.progress);
        task.progress = Math.min(100, Math.max(0, p));
      } else if (typeof action.payload.delta === "number") {
        // delta update (backwards compatible)
        task.progress = Math.min(100, Math.max(0, task.progress + action.payload.delta));
      } else {
        // nothing to do
        return;
      }

      task.completed = task.progress >= 100;
    },

    toggleTaskCompletion(state, action: PayloadAction<{ memberId: string; taskId: string }>) {
      const { memberId, taskId } = action.payload;
      const member = state.entities[memberId];
      if (!member || !member.tasks) return;
      const task = member.tasks.find((t) => t.id === taskId);
      if (!task) return;
      task.completed = !task.completed;
      if (task.completed) task.progress = 100;
      else if (task.progress >= 100) task.progress = 90; // gentle reset when toggling off
    },

    updateMemberStatus(state, action: PayloadAction<{ memberId: string; status: Member["status"] }>) {
      const { memberId, status } = action.payload;
      if (state.entities[memberId]) state.entities[memberId]!.status = status;
    },

    removeTask(state, action: PayloadAction<{ memberId: string; taskId: string }>) {
      const { memberId, taskId } = action.payload;
      const member = state.entities[memberId];
      if (!member || !member.tasks) return;
      member.tasks = member.tasks.filter((t) => t.id !== taskId);
    },
  },
});

export const {
  addMembers,
  assignTask,
  updateTaskProgress,
  toggleTaskCompletion,
  updateMemberStatus,
  removeTask,
} = membersSlice.actions;

export default membersSlice.reducer;

// ----------- Important export that Dashboard expects --------------
// Export selectors bound to RootState so you can do:
// const membersArray = useAppSelector(membersSelectors.selectAll);
export const membersSelectors = membersAdapter.getSelectors<RootState>(
  (state) => state.members as ReturnType<typeof membersAdapter.getInitialState>
);
