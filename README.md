# Ksav · כתב

Typing tutor for Windows in English and Lashon Hakodesh.

![Screenshot](docs/typing.png)

## Features

- 30 lessons per language
- Keyboard tour and letter group drills
- On-screen hands that show which finger presses each key
- Nekudos practice
- Tanach and Mishnah texts
- Custom texts and books (.txt, .epub)
- Speed tests and games
- Progress tracking
- Multiple profiles
- English and Hebrew interface
- QWERTY, Dvorak and Colemak layouts

## Requirements

- Windows 10 or 11 (64-bit)

## Installation

Download the installer from Releases. It can install for the current user or for all users.

## Building

Requires the .NET 10 SDK, PowerShell 7 and NSIS 3.

```powershell
pwsh installer\build.ps1
```

Output is written to `dist`.

## License

Code: [MIT](LICENSE)

Hebrew texts (`src/ui/hebrew.js`): adapted from [Hebrew Wikisource](https://he.wikisource.org), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
