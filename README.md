# CS2 Config Support for Visual Studio Code

Syntax highlighting, IntelliSense and formatting for Counter-Strike 2 `.cfg` files. Recognizes all cvars & commands as of [CS2 Build 26281801](https://steamdb.info/patchnotes/26281801/).

[![Version](https://vsmarketplacebadges.dev/version/mario-morales-ortega.cs2-cfg-syntax.svg)](https://marketplace.visualstudio.com/items?itemName=mario-morales-ortega.cs2-cfg-syntax)
[![Installs](https://vsmarketplacebadges.dev/installs/mario-morales-ortega.cs2-cfg-syntax.svg)](https://marketplace.visualstudio.com/items?itemName=mario-morales-ortega.cs2-cfg-syntax)
[![Rating](https://vsmarketplacebadges.dev/rating/mario-morales-ortega.cs2-cfg-syntax.svg)](https://marketplace.visualstudio.com/items?itemName=mario-morales-ortega.cs2-cfg-syntax)
[![License](https://img.shields.io/github/license/mariomo16/cs2-cfg-support)](LICENSE)
[![Build](https://github.com/mariomo16/cs2-cfg-support/actions/workflows/ci.yml/badge.svg)](https://github.com/mariomo16/cs2-cfg-syntax/actions/workflows/ci.yml)

## Preview

> Screenshots taken with Dark 2026 (built-in theme)

| Without Extension                                                                                                                              | With Extension                                                                                                                                     |
| ---------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| ![CS2 config file without syntax highlighting](https://raw.githubusercontent.com/mariomo16/cs2-cfg-support/refs/heads/main/images/codeOff.png) | ![CS2 config file with syntax highlighting enabled](https://raw.githubusercontent.com/mariomo16/cs2-cfg-support/refs/heads/main/images/codeOn.png) |

## Features

### Syntax Highlighting

- **ConVars & Commands**: All current console commands and variables (e.g., `sensitivity`)
- **Aliases**: Custom alias definitions with highlighted names
- **Keybinds**: All keys, mouse buttons, and scancodes
- **Maps & Weapons**: Map names (`de_cbble`, `cs_italy`) and weapon identifiers
- **Network**: IPv4 addresses and hostnames with ports
- **Values**: Numbers, booleans, and strings
- **Comments**: Line comments starting with `//`

### IntelliSense

- **Autocompletion**: All ConVars and Commands with type hints
- **Hover information**: Displays command name, default value, flags, and description for any command
- **Error reporting**: Unknown commands appear as red squiggly lines and in the Problems panel
- **Alias detection**: Aliases defined in the same file (e.g. `alias "cbble" "map de_cbble"`) are recognized
- **Alias hover**: Hovering a defined alias shows where it is defined and what it executes

### Formatting

Use **Format Document** (`Shift+Alt+F`) or enable format on save. The formatter:

- Converts tabs to spaces using the editor tab size
- Aligns the first value to column 49 and extra values or inline comments to column 78
- Keeps exactly one space after each `;` and removes useless ones (trailing, repeated, or before a comment)
- Trims spaces at the start and end of quoted values, keeping inner spaces
- Removes trailing whitespace and ensures the file ends with a single newline

Lines with several commands outside quotes (e.g. `cmd1; cmd2`) are not aligned, only cleaned up.

### Code Folding

Organize long configs with comment-based regions. Nested regions are supported.

```sh
// #region Example region
bind "MWHEELUP" "+jump"
bind "CTRL" "+duck"
// #endregion
```

## Installation

Search **CS2 Config Support** in the VS Code Extensions panel or install directly from the [Visual Studio Marketplace](https://marketplace.visualstudio.com/items?itemName=mario-morales-ortega.cs2-cfg-syntax).

## Setup

The extension activates automatically when you open a `.cfg` file. If it doesn't:

1. Open a `.cfg` file
2. Click the language indicator in the bottom-right corner
3. Select **Configure File Association for '.cfg'...**
4. Search and select **CS2 Config**

Alternatively, add this to your user settings (`Ctrl+,`):

```json
"files.associations": {
  "*.cfg": "cs2-cfg"
}
```

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for version history and updates.
