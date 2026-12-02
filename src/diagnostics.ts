import * as vscode from "vscode";
import { getDocumentCache } from "./aliases";
import { KNOWN_COMMANDS } from "./commands";
import { LANGUAGE_ID } from "./constants";

export function validateDocument(
  document: vscode.TextDocument,
): vscode.Diagnostic[] {
  const diagnostics: vscode.Diagnostic[] = [];
  const { lines, aliases } = getDocumentCache(document);

  for (const [i, rawLine] of lines.entries()) {
    const line = rawLine.trim();
    if (!line || line.startsWith("//")) continue;

    const [firstToken] = line.split(/\s+/, 1);
    if (!firstToken) continue;

    const normalizedToken = firstToken.toLowerCase();
    if (KNOWN_COMMANDS.has(normalizedToken) || aliases.has(normalizedToken)) {
      continue;
    }

    const tokenStart = rawLine.indexOf(firstToken);
    const range = new vscode.Range(
      i,
      tokenStart,
      i,
      tokenStart + firstToken.length,
    );
    const diagnostic = new vscode.Diagnostic(
      range,
      `Unrecognized command or cvar: ${firstToken}`,
      vscode.DiagnosticSeverity.Error,
    );
    diagnostic.source = LANGUAGE_ID;
    diagnostic.code = "unknown-command";
    diagnostics.push(diagnostic);
  }

  return diagnostics;
}
