<div align="center">

<img src="src-tauri/icons/icon.png" width="96" height="96" alt="tauri-music-player Logo" />

# 跨平台音乐播放器

**基于 Tauri、Vue 与 Rust 构建的跨平台音乐播放器 — 支持文件夹导入与实时音频可视化。**

[![Stars](https://img.shields.io/github/stars/wangchaozhi/tauri-music-player?style=flat&color=f59e0b)](https://github.com/wangchaozhi/tauri-music-player/stargazers)

**简体中文** | [English](README.en.md) | [日本語](README.ja.md)

</div>

---

一个使用 Tauri + Vue + Rust 构建的现代化跨平台音乐播放器。

## 项目截图

图片来自[知乎项目介绍](https://zhuanlan.zhihu.com/p/2097356538990150935)。

**音乐播放器主界面**

![音乐播放器主界面](docs/images/zhihu/2097356538990150935-01.jpg)

## 功能特性

- 支持多种音频格式（MP3、FLAC、WAV、OGG）
- 完整的播放控制（播放/暂停/停止/上一首/下一首）
- 文件夹音乐导入
- 实时音频可视化效果
- 音量控制
- 响应式设计，支持不同屏幕尺寸
- 现代化 UI 设计
- 高性能跨平台支持（Windows、macOS、Linux）

## 技术栈

- **前端**：Vue 3 + Vite
- **后端**：Rust + Tauri
- **音频处理**：Rodio
- **UI 组件**：Lucide Vue Next、Vue Slider Component
- **样式**：CSS3 with Backdrop Filter

## 安装和运行

### 前置要求

- Node.js（推荐 v18+）
- Rust（最新稳定版）
- Yarn 或 npm

### 开发环境

1. 克隆项目
```bash
git clone https://github.com/wangchaozhi/tauri-music-player.git
cd tauri-music-player
```

2. 安装前端依赖
```bash
yarn install
# 或
npm install
```

3. 安装 Tauri CLI
```bash
cargo install tauri-cli
```

4. 运行开发服务器
```bash
yarn tauri dev
# 或
npm run tauri dev
```

### 构建

```bash
yarn tauri build
# 或
npm run tauri build
```

## 使用说明

1. **导入音乐**：点击右上角的“选择音乐文件夹”按钮，选择包含音乐文件的文件夹
2. **播放音乐**：在播放列表中点击任意歌曲开始播放
3. **控制播放**：使用中央的播放控制按钮
4. **调节音量**：使用音量滑块调节播放音量
5. **音频可视化**：播放时可以看到实时的音频波形和频谱效果

## 支持的音频格式

- MP3
- FLAC
- WAV
- OGG

## 项目结构

```text
tauri-music-player/
├── src/                    # Vue 前端源码
│   ├── App.vue             # 主应用组件
│   ├── components/         # Vue 组件
│   └── main.js             # 前端入口
├── src-tauri/              # Rust 后端源码
│   ├── src/
│   │   ├── lib.rs          # 主要的 Rust 逻辑
│   │   └── main.rs         # 应用入口
│   ├── Cargo.toml          # Rust 依赖配置
│   └── tauri.conf.json     # Tauri 配置
└── package.json            # 前端依赖配置
```

## 推荐的 IDE 设置

- [VS Code](https://code.visualstudio.com/) + [Vue - Official](https://marketplace.visualstudio.com/items?itemName=Vue.volar) + [Tauri](https://marketplace.visualstudio.com/items?itemName=tauri-apps.tauri-vscode) + [rust-analyzer](https://marketplace.visualstudio.com/items?itemName=rust-lang.rust-analyzer)

## 开发贡献

欢迎提交 Issue 和 Pull Request！

## 许可证

MIT License
