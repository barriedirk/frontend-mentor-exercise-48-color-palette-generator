/* oxlint-disable react/only-export-components */
import { createContext, useContext, useEffect, useReducer } from "react";
import type { Dispatch, ReactNode } from "react";
import { initialState, persistState, reducer } from "./paletteState";
import type { AppAction, AppState } from "./paletteState";

const AppStateContext = createContext<AppState | null>(null);
const AppDispatchContext = createContext<Dispatch<AppAction> | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);

  useEffect(() => {
    persistState(state);
  }, [state]);

  useEffect(() => {
    document.documentElement.dataset.theme = state.theme;
  }, [state.theme]);

  return (
    <AppStateContext.Provider value={state}>
      <AppDispatchContext.Provider value={dispatch}>{children}</AppDispatchContext.Provider>
    </AppStateContext.Provider>
  );
}

export function useAppState(): AppState {
  const value = useContext(AppStateContext);
  if (!value) throw new Error("useAppState must be used within AppProvider");
  return value;
}

export function useAppDispatch(): Dispatch<AppAction> {
  const value = useContext(AppDispatchContext);
  if (!value) throw new Error("useAppDispatch must be used within AppProvider");
  return value;
}
