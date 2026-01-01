import { createContext, useContext, type ReactNode } from "react";

export function createContextProvider<T>() {
  const Context = createContext<T | undefined>(undefined);

  function Provider({ value, children }: { value: T; children: ReactNode }) {
    return <Context.Provider value={value}>{children}</Context.Provider>;
  }

  function useCustomContext(): T {
    const context = useContext(Context);
    if (context === undefined) {
      throw new Error("useCustomContext must be used within its Provider");
    }
    return context;
  }

  return { Provider, useContext: useCustomContext };
}
