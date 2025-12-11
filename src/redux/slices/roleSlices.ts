// src/redux/slices/roleSlice.ts
import { createSlice } from '@reduxjs/toolkit';
import type {PayloadAction} from '@reduxjs/toolkit';

type Role = 'lead' | 'member';
interface RoleState {
  currentRole: Role;
  currentUserId: string | null; // ID of logged-in user
}

const initialState: RoleState = {
  currentRole: 'member',
  currentUserId: null,
};

const roleSlice = createSlice({
  name: 'role',
  initialState,
  reducers: {
    switchRole(state, action: PayloadAction<Role>) {
      state.currentRole = action.payload;
    },
    setUser(state, action: PayloadAction<string | null>) {
      state.currentUserId = action.payload;
    },
  },
});

export const { switchRole, setUser } = roleSlice.actions;
export default roleSlice.reducer;