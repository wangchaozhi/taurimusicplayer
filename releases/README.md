# 音乐播放器发布文件

## macOS 版本 ✅

### 可用文件：
- `musicplayer_0.1.0_aarch64.dmg` - macOS 安装包（适用于 Apple Silicon Mac）
- `musicplayer.app` - macOS 应用程序包

### 安装说明：
1. **DMG 安装包**：双击 `musicplayer_0.1.0_aarch64.dmg`，然后将应用拖拽到 Applications 文件夹
2. **APP 文件**：直接双击 `musicplayer.app` 运行，或将其拖拽到 Applications 文件夹

### 系统要求：
- macOS 10.15 或更高版本
- Apple Silicon (M1/M2/M3) 处理器

## Windows 版本 ⏳

由于交叉编译限制，Windows 版本需要在 Windows 系统上构建。

### 在 Windows 系统上构建步骤：

#### 1. 安装必要工具
```powershell
# 安装 Node.js 和 Yarn
winget install OpenJS.NodeJS
winget install Yarn.Yarn

# 安装 Rust
winget install Rustlang.Rustup

# 安装 Visual Studio Build Tools
winget install Microsoft.VisualStudio.2022.BuildTools
```

#### 2. 克隆项目并构建
```powershell
git clone [项目地址]
cd MusicPlayer
yarn install
npm run tauri build
```

#### 3. 构建输出
构建完成后，Windows 安装包将生成在：
- `src-tauri/target/release/bundle/msi/musicplayer_0.1.0_x64_en-US.msi` - Windows 安装包
- `src-tauri/target/release/bundle/nsis/musicplayer_0.1.0_x64-setup.exe` - Windows 安装程序

## 功能特性

✅ **音频播放**
- 支持 MP3、FLAC、WAV、OGG 格式
- 播放、暂停、停止、上一首、下一首
- 音量控制和进度条拖拽

✅ **播放模式**
- 顺序播放
- 随机播放  
- 单曲循环

✅ **播放列表**
- 文件夹加载
- 歌曲列表显示
- 当前播放歌曲高亮

✅ **配置持久化**
- 自动保存播放模式、音量、播放列表
- 应用重启后恢复上次播放状态
- 支持从上次播放位置继续

✅ **用户界面**
- 现代化 Vue.js 界面
- 响应式设计
- 音频可视化效果
- 调试面板

## 技术栈

- **前端**: Vue 3 + Vite
- **后端**: Rust + Tauri
- **音频处理**: Web Audio API + Rodio
- **样式**: CSS3 + 自定义组件

## 版本信息

- **版本**: 0.1.0
- **构建日期**: 2025-08-16
- **支持平台**: macOS (Apple Silicon), Windows (x64)

## 注意事项

1. **macOS 安全警告**: 首次运行时可能出现"无法验证开发者"警告，请在系统偏好设置 > 安全性与隐私中允许运行
2. **文件权限**: 应用需要访问音乐文件夹的权限
3. **音频格式**: 确保音乐文件为支持的格式（MP3、FLAC、WAV、OGG）

## 问题反馈

如遇到问题，请提供：
- 操作系统版本
- 错误信息截图
- 音频文件格式和路径
- 详细的操作步骤
