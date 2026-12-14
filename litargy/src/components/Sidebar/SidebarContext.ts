import { createContext } from "react";

/** Internal context informing Sidebar and SidebarToggle when rendered inside AppShell's hidden-mode overlay drawer. */
export const SidebarDrawerContext = createContext(false);
