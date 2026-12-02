import * as vscode from "vscode";

const VALUE_COLUMN = 49;
const EXTRA_COLUMN = 77;

function tokenize(text: string): TokenizedLine {
  const tokens: string[] = [];
  let current = "";
  let inQuotes = false;
  let hasSemicolon = false;

  for (let i = 0; i < text.length; i++) {
    const char = text.charAt(i);

    if (!inQuotes && current === "" && text.startsWith("//", i)) {
      tokens.push(text.slice(i));
      return { tokens, hasSemicolon };
    }

    if (char === '"') {
      inQuotes = !inQuotes;
    }

    if (!inQuotes && char === ";") {
      hasSemicolon = true;
    }

    if (!inQuotes && /\s/.test(char)) {
      if (current) {
        tokens.push(current);
        current = "";
      }
      continue;
    }

    current += char;
  }

  if (current) {
    tokens.push(current);
  }

  return { tokens, hasSemicolon };
}

interface TokenizedLine {
  tokens: string[];
  hasSemicolon: boolean;
}

function padToColumn(text: string, column: number): string {
  const targetLength = column - 1;

  return text.length >= targetLength
    ? `${text} `
    : text.padEnd(targetLength, " ");
}

function formatLine(rawLine: string, tabSize: number): string {
  const line = rawLine.replace(/\t/g, " ".repeat(tabSize)).trimEnd();
  const trimmed = line.trim();

  if (!trimmed || trimmed.startsWith("//")) {
    return line;
  }

  const { tokens, hasSemicolon } = tokenize(trimmed);

  // Lines with several commands (a; b) are left alone: only tabs and trailing spaces are normalized.
  if (hasSemicolon) {
    return line;
  }

  const [command, second, ...rest] = tokens;

  if (!command || !second) {
    return line;
  }

  const indent = line.slice(0, line.length - line.trimStart().length);
  const startsWithComment = second.startsWith("//");
  const value = startsWithComment ? "" : second;
  const extra = (startsWithComment ? [second, ...rest] : rest).join(" ");

  let result = padToColumn(indent + command, VALUE_COLUMN) + value;

  if (extra) {
    result = padToColumn(result, EXTRA_COLUMN) + extra;
  }

  return result.trimEnd();
}

export function formatDocument(
  document: vscode.TextDocument,
  options: vscode.FormattingOptions,
): vscode.TextEdit[] {
  const edits: vscode.TextEdit[] = [];

  for (let i = 0; i < document.lineCount; i++) {
    const line = document.lineAt(i);
    const formatted = formatLine(line.text, options.tabSize);

    if (formatted !== line.text) {
      edits.push(vscode.TextEdit.replace(line.range, formatted));
    }
  }

  return edits;
}
