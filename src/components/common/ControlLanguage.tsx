"use client";
import { createContext, useContext } from "react";
const ControlLanguage = createContext<"bn" | "en">("bn");
export const ControlLanguageProvider = ControlLanguage.Provider;
export function useEnglishControls() {
  return useContext(ControlLanguage) === "en";
}
