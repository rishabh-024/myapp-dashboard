import { configureStore, combineReducers } from '@reduxjs/toolkit';
import membersReducer from './slices/memberSlice';
import roleReducer from './slices/roleSlices';

const PERSIST_KEY = 'team_pulse_v1';

function saveStateToLocalStorage(state: any) {
  try {
    localStorage.setItem(PERSIST_KEY, JSON.stringify(state));
  } catch {}
}

function loadStateFromLocalStorage() {
  try {
    const s = localStorage.getItem(PERSIST_KEY);
    if (!s) return undefined;
    return JSON.parse(s);
  } catch { return undefined; }
}

export const rootReducer = combineReducers({
    members: membersReducer,
    role: roleReducer,
});

export const store = configureStore({
  reducer: rootReducer,
  preloadedState: loadStateFromLocalStorage(),
})

store.subscribe(() => {
  saveStateToLocalStorage(store.getState());
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
