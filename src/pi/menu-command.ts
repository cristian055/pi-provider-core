/**
 * The pi coding-agent adapter for the parametric menu framework (issue #2
 * Carencia 2): `pi.registerCommand` + `getArgumentCompletions` over the
 * host-agnostic half in `src/core/menu-command.ts`.
 *
 * Everything the adapter knows about a menu is what the provider declared in
 * its `MenuSpec` — the name, the description and the option table. Usage,
 * completions, status and persistence come from the core module.
 */

import type {
  ExtensionAPI,
  ExtensionCommandContext,
} from "@earendil-works/pi-coding-agent";
import {
  menuCompletions,
  runMenu,
  type MenuSpec,
} from "../core/menu-command.ts";

export interface MenuCommandOptions {
  /** Workspace the menu file search starts from; defaults to the process cwd. */
  workspaceRoot?: string;
  /** Injectable pi agent dir (tests); defaults to the host's agent dir. */
  agentDir?: string;
}

/** Register a menu command. No-ops on hosts without `registerCommand`. */
export function registerMenuCommand<State>(
  pi: ExtensionAPI,
  menu: MenuSpec<State>,
  options: MenuCommandOptions = {},
): void {
  if (typeof pi.registerCommand !== "function") return;
  pi.registerCommand(menu.name, {
    description: menu.description,
    getArgumentCompletions: (argumentPrefix: string) =>
      menuCompletions(menu, argumentPrefix),
    handler: async (args: string, ctx: ExtensionCommandContext) => {
      const result = await runMenu(menu, args, {
        workspaceRoot: options.workspaceRoot,
        agentDir: options.agentDir,
      });
      ctx.ui.notify(result.message, result.level);
    },
  });
}
