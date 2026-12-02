import * as vscode from "vscode";
import { LANGUAGE_ID } from "./constants";

export interface AliasInfo {
  name: string;
  action: string;
  line: number;
}

interface DocumentCacheEntry {
  version: number;
  lines: string[];
  aliases: Map<string, AliasInfo>;
}

const ALIAS_DEFINITION_PATTERN =
  /^\s*alias\s+(?:"([a-zA-Z0-9_+-]+)"|([a-zA-Z0-9_+-]+))\s+(?:"([^"]*)"|(\S+))/i;

const aliasCache = new Map<string, DocumentCacheEntry>();

function collectAliases(lines: readonly string[]): Map<string, AliasInfo> {
  const aliases = new Map<string, AliasInfo>();

  for (const [i, line] of lines.entries()) {
    const match = ALIAS_DEFINITION_PATTERN.exec(line);
    if (!match) continue;

    const aliasName = match[1] ?? match[2];
    if (!aliasName) continue;

    aliases.set(aliasName.toLowerCase(), {
      name: aliasName,
      action: match[3] ?? match[4] ?? "",
      line: i,
    });
  }

  return aliases;
}

export function getDocumentCache(
  document: vscode.TextDocument,
): DocumentCacheEntry {
  const key = document.uri.toString();
  const cached = aliasCache.get(key);

  if (cached?.version === document.version) {
    return cached;
  }

  const lines = document.getText().split("\n");
  const entry: DocumentCacheEntry = {
    version: document.version,
    lines,
    aliases: collectAliases(lines),
  };
  aliasCache.set(key, entry);

  return entry;
}

export function clearDocumentCache(document: vscode.TextDocument): void {
  aliasCache.delete(document.uri.toString());
}

export function buildAliasMarkdown(alias: AliasInfo): vscode.MarkdownString {
  const md = new vscode.MarkdownString();
  md.appendMarkdown(`**${alias.name}**\n\n`);
  md.appendMarkdown(`Defined at line ${alias.line + 1}\n\n`);
  md.appendCodeblock(alias.action, LANGUAGE_ID);

  return md;
}
