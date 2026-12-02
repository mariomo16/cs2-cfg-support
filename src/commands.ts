import * as vscode from "vscode";
import commandsJson from "../resources/commands.json";

interface CommandInfo {
  name: string;
  defaultValue?: string | number | boolean;
  flags?: string[];
  description?: string;
}

const commands = commandsJson.commands as CommandInfo[];

function buildCommandMarkdown(cmd: CommandInfo): vscode.MarkdownString {
  const md = new vscode.MarkdownString();
  md.appendMarkdown(`**${cmd.name}**\n\n`);

  const description =
    cmd.description ||
    `Type 'help ${cmd.name}' in the in-game console to get more info.`;
  md.appendMarkdown(`${description}\n\n`);

  if (cmd.flags?.length) {
    md.appendMarkdown(`**Flags:** \`${cmd.flags.join(", ")}\``);
  }

  return md;
}

export const COMMANDS_MAP = new Map(
  commands.map((cmd) => [cmd.name.toLowerCase(), buildCommandMarkdown(cmd)]),
);

export const KNOWN_COMMANDS = new Set(COMMANDS_MAP.keys());

export const COMPLETION_ITEMS = commands.map((cmd) => {
  const isConCommand = cmd.defaultValue === "cmd";
  const item = new vscode.CompletionItem(
    cmd.name,
    isConCommand
      ? vscode.CompletionItemKind.Function
      : vscode.CompletionItemKind.Variable,
  );
  item.detail = isConCommand ? "Command" : "Console Variable";
  item.documentation = COMMANDS_MAP.get(cmd.name);

  return item;
});
