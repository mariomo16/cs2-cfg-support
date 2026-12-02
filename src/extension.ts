import * as vscode from "vscode";
import {
  buildAliasMarkdown,
  clearDocumentCache,
  getDocumentCache,
} from "./aliases";
import { COMMANDS_MAP, COMPLETION_ITEMS } from "./commands";
import { LANGUAGE_ID } from "./constants";
import { validateDocument } from "./diagnostics";
import { formatDocument } from "./formatter";

export function activate(context: vscode.ExtensionContext): void {
  const completionProvider = vscode.languages.registerCompletionItemProvider(
    LANGUAGE_ID,
    {
      provideCompletionItems(): vscode.CompletionList {
        return new vscode.CompletionList(COMPLETION_ITEMS, false);
      },
    },
  );

  const hoverProvider = vscode.languages.registerHoverProvider(LANGUAGE_ID, {
    provideHover(document, position): vscode.Hover | null {
      const range = document.getWordRangeAtPosition(position, /[+-]?[\w-]+/);
      if (!range) return null;

      const word = document.getText(range).toLowerCase();

      const alias = getDocumentCache(document).aliases.get(word);
      if (alias) {
        return new vscode.Hover(buildAliasMarkdown(alias), range);
      }

      const md = COMMANDS_MAP.get(word);
      return md ? new vscode.Hover(md, range) : null;
    },
  });

  const diagnosticCollection =
    vscode.languages.createDiagnosticCollection(LANGUAGE_ID);

  const updateDiagnostics = (document: vscode.TextDocument) => {
    if (document.languageId !== LANGUAGE_ID) return;
    diagnosticCollection.set(document.uri, validateDocument(document));
  };

  const formattingProvider =
    vscode.languages.registerDocumentFormattingEditProvider(LANGUAGE_ID, {
      provideDocumentFormattingEdits(document, options) {
        return formatDocument(document, options);
      },
    });

  vscode.workspace.textDocuments.forEach(updateDiagnostics);

  context.subscriptions.push(
    completionProvider,
    hoverProvider,
    formattingProvider,
    diagnosticCollection,
    vscode.workspace.onDidChangeTextDocument((event) =>
      updateDiagnostics(event.document),
    ),
    vscode.workspace.onDidOpenTextDocument(updateDiagnostics),
    vscode.workspace.onDidSaveTextDocument(updateDiagnostics),
    vscode.workspace.onDidCloseTextDocument((document) => {
      clearDocumentCache(document);
      diagnosticCollection.delete(document.uri);
    }),
  );
}
