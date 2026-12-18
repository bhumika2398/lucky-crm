"use client";
import { createContext, useContext, useMemo } from "react";
import { withHelpers } from "@/lib/catalog";

const Ctx = createContext(null);
// The server passes the live catalogue (from the CRM database) once; client components read it here.
export function CatalogProvider({ catalog, children }) {
  const value = useMemo(() => withHelpers(catalog), [catalog]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export const useCatalog = () => useContext(Ctx);
