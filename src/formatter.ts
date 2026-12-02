import * as vscode from "vscode";

const VALUE_COLUMN = 49;
const EXTRA_COLUMN = 77;

interface TokenizedLine {
  tokens: string[];
  hasSemicolon: boolean;
}

function trimQuotedValues(text: string): string {
  let result = "";
  let i = 0;

  while (i < text.length) {
    // Everything after an unquoted // is a comment and is left untouched.
    if (text.startsWith("//", i)) {
      return result + text.slice(i);
    }

    if (text.charAt(i) === '"') {
      const end = text.indexOf('"', i + 1);

      // Unclosed quote: leave the rest of the line as it is.
      if (end === -1) {
        return result + text.slice(i);
      }

      result += `"${text.slice(i + 1, end).trim()}"`;
      i = end + 1;
      continue;
    }

    result += text.charAt(i);
    i++;
  }

  return result;
}

function normalizeSemicolons(text: string): string {
  let result = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text.charAt(i);

    // Everything after an unquoted // is a comment and is left untouched.
    if (!inQuotes && text.startsWith("//", i)) {
      return result + text.slice(i);
    }

    if (char === '"') {
      inQuotes = !inQuotes;
      result += char;
      continue;
    }

    if (char === ";") {
      // Skip whitespace and any further semicolons (empty commands).
      let j = i + 1;
      while (j < text.length && /[\s;]/.test(text.charAt(j))) {
        j++;
      }

      const next = text.charAt(j);
      const isEnd = j >= text.length;
      const isClosingQuote = inQuotes && next === '"';
      const isComment = !inQuotes && text.startsWith("//", j);

      result = result.trimEnd();

      if (isEnd || isClosingQuote) {
        // Trailing semicolon: it does nothing, so it is dropped.
      } else if (isComment) {
        result += " ";
      } else {
        result += "; ";
      }

      i = j - 1;
      continue;
    }

    result += char;
  }

  return result;
}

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

function padToColumn(text: string, column: number): string {
  const targetLength = column - 1;

  return text.length >= targetLength
    ? `${text} `
    : text.padEnd(targetLength, " ");
}

function formatLine(rawLine: string, tabSize: number): string {
  const line = normalizeSemicolons(
    trimQuotedValues(rawLine.replace(/\t/g, " ".repeat(tabSize))),
  ).trimEnd();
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

  let lastContentLine = document.lineCount - 1;
  while (
    lastContentLine >= 0 &&
    document.lineAt(lastContentLine).isEmptyOrWhitespace
  ) {
    lastContentLine--;
  }

  for (let i = 0; i <= lastContentLine; i++) {
    const line = document.lineAt(i);
    const formatted = formatLine(line.text, options.tabSize);

    if (formatted !== line.text) {
      edits.push(vscode.TextEdit.replace(line.range, formatted));
    }
  }

  // Exactly one final newline: everything after the last content line is replaced by a single EOL.
  if (lastContentLine >= 0) {
    const eol = document.eol === vscode.EndOfLine.CRLF ? "\r\n" : "\n";
    const tailRange = new vscode.Range(
      document.lineAt(lastContentLine).range.end,
      document.lineAt(document.lineCount - 1).range.end,
    );

    if (document.getText(tailRange) !== eol) {
      edits.push(vscode.TextEdit.replace(tailRange, eol));
    }
  }

  return edits;
}
