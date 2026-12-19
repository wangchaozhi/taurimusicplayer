<div align="center">

<img src="src-tauri/icons/icon.png" width="96" height="96" alt="tauri-music-player Logo" />

# Tauri Music Player

**A modern cross-platform desktop music player built with Tauri, Vue, and Rust — folder import and real-time audio visualization.**

[![Stars](https://img.shields.io/github/stars/wangchaozhi/tauri-music-player?style=flat&color=f59e0b)](https://github.com/wangchaozhi/tauri-music-player/stargazers)

**English** | [简体中文](README.zh-CN.md) | [日本語](README.ja.md)

</div>

---

A modern cross-platform desktop music player built with Tauri, Vue 3, and Rust, featuring folder-based library import and real-time audio visualization.

## Screenshots

Image from the [Zhihu project introduction](https://zhuanlan.zhihu.com/p/2097356538990150935).

**Main Player Interface**

![Main Player Interface](docs/images/zhihu/2097356538990150935-01.jpg)

## Features

- Multi-format audio playback (`MP3`, `FLAC`, `WAV`, `OGG`).
- Complete playback controls (play, pause, stop, previous, next).
- Folder-based music import.
- Real-time audio waveform and spectrum visualization.
- Volume slider control.
- Responsive, modern frosted-glass UI design.
- Lightweight cross-platform support for Windows, macOS, and Linux.

## Tech Stack

- **Frontend**: Vue 3 + Vite
- **Backend**: Rust + Tauri
- **Audio Engine**: Rodio
- **UI Components**: Lucide Vue Next, Vue Slider Component
- **Styling**: CSS3 with Backdrop Filter

## Installation & Development

### Prerequisites

- Node.js (v18+ recommended)
- Rust (latest stable)
- Yarn or npm

### Run Locally

1. Clone the repository:

```bash
git clone https://github.com/wangchaozhi/tauri-music-player.git
cd tauri-music-player
```

2. Install frontend dependencies:

```bash
yarn install
# or
npm install
```

3. Install Tauri CLI:

```bash
cargo install tauri-cli
```

4. Start the development server:

```bash
yarn tauri dev
# or
npm run tauri dev
```

### Build

```bash
yarn tauri build
# or
npm run tauri build
```

## Usage

1. **Import Music**: Click the **Select Music Folder** button in the top-right corner and choose a folder containing audio files.
2. **Play Tracks**: Click any song in the playlist to begin playback.
3. **Playback Controls**: Use the central controls for play/pause/stop and track switching.
4. **Volume**: Adjust playback volume with the volume slider.
5. **Audio Visualization**: Watch real-time waveform and spectrum effects during playback.

## Supported Audio Formats

- MP3
- FLAC
- WAV
- OGG

## Project Structure

```text
tauri-music-player/
├── src/                    # Vue frontend source
│   ├── App.vue             # Main app component
│   ├── components/         # Vue components
│   └── main.js             # Frontend entry point
├── src-tauri/              # Rust backend source
│   ├── src/
│   │   ├── lib.rs          # Core Rust logic
│   │   └── main.rs         # Application entry point
│   ├── Cargo.toml          # Rust dependencies
│   └── tauri.conf.json     # Tauri configuration
└── package.json            # Frontend dependencies
```

## Recommended IDE Setup

- [VS Code](https://code.visualstudio.com/) + [Vue - Official](https://marketplace.visualstudio.com/items?itemName=Vue.volar) + [Tauri](https://marketplace.visualstudio.com/items?itemName=tauri-apps.tauri-vscode) + [rust-analyzer](https://marketplace.visualstudio.com/items?itemName=rust-lang.rust-analyzer)

## Contributing

Issues and Pull Requests are welcome!

## License

MIT License
