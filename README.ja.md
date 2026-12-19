<div align="center">

<img src="src-tauri/icons/icon.png" width="96" height="96" alt="tauri-music-player Logo" />

# Tauri Music Player

**Tauri・Vue・Rust で構築されたモダンなクロスプラットフォーム音楽プレイヤー — フォルダ読み込みとリアルタイム音声ビジュアライゼーションに対応。**

[![Stars](https://img.shields.io/github/stars/wangchaozhi/tauri-music-player?style=flat&color=f59e0b)](https://github.com/wangchaozhi/tauri-music-player/stargazers)

[English](README.md) | [简体中文](README.zh-CN.md) | **日本語**

</div>

---

Tauri・Vue 3・Rust で構築されたモダンなクロスプラットフォーム音楽プレイヤーです。フォルダ単位の楽曲インポートとリアルタイム音声ビジュアライゼーションを備えています。

## スクリーンショット

画像は [Zhihu プロジェクト紹介記事](https://zhuanlan.zhihu.com/p/2097356538990150935) より引用しています。

**メイン画面**

![メイン画面](docs/images/zhihu/2097356538990150935-01.jpg)

## 主な機能

- 複数のオーディオ形式に対応（MP3 / FLAC / WAV / OGG）
- 再生・一時停止・停止・前の曲・次の曲のフル再生コントロール
- フォルダ単位での音楽ファイル読み込み
- リアルタイム波形・スペクトラムビジュアライゼーション
- ボリュームスライダー調整
- レスポンシブかつモダンなすりガラス風 UI
- Windows / macOS / Linux 対応の軽量クロスプラットフォーム動作

## 技術スタック

- **フロントエンド**：Vue 3 + Vite
- **バックエンド**：Rust + Tauri
- **オーディオ処理**：Rodio
- **UI コンポーネント**：Lucide Vue Next、Vue Slider Component
- **スタイリング**：CSS3（Backdrop Filter）

## インストールと開発

### 前提条件

- Node.js（v18+ 推奨）
- Rust（最新安定版）
- Yarn または npm

### 開発環境での起動

1. リポジトリをクローン：

```bash
git clone https://github.com/wangchaozhi/tauri-music-player.git
cd tauri-music-player
```

2. フロントエンド依存関係をインストール：

```bash
yarn install
# または
npm install
```

3. Tauri CLI をインストール：

```bash
cargo install tauri-cli
```

4. 開発サーバーを起動：

```bash
yarn tauri dev
# または
npm run tauri dev
```

### ビルド

```bash
yarn tauri build
# または
npm run tauri build
```

## 使い方

1. **音楽を読み込む**：右上の「音楽フォルダを選択」ボタンから音楽ファイルが入ったフォルダを選択します。
2. **再生する**：プレイリスト内の曲をクリックして再生を開始します。
3. **再生操作**：中央のコントロールボタンで再生・一時停止・曲送りを行います。
4. **音量調整**：ボリュームスライダーで音量を調整します。
5. **ビジュアライゼーション**：再生中にリアルタイムの波形・スペクトラム表示を楽しめます。

## 対応オーディオ形式

- MP3
- FLAC
- WAV
- OGG

## プロジェクト構成

```text
tauri-music-player/
├── src/                    # Vue フロントエンドソース
│   ├── App.vue             # メインコンポーネント
│   ├── components/         # Vue コンポーネント
│   └── main.js             # エントリーポイント
├── src-tauri/              # Rust バックエンドソース
│   ├── src/
│   │   ├── lib.rs          # Rust コアロジック
│   │   └── main.rs         # アプリエントリーポイント
│   ├── Cargo.toml          # Rust 依存定義
│   └── tauri.conf.json     # Tauri 設定
└── package.json            # フロントエンド依存定義
```

## 推奨 IDE 構成

- [VS Code](https://code.visualstudio.com/) + [Vue - Official](https://marketplace.visualstudio.com/items?itemName=Vue.volar) + [Tauri](https://marketplace.visualstudio.com/items?itemName=tauri-apps.tauri-vscode) + [rust-analyzer](https://marketplace.visualstudio.com/items?itemName=rust-lang.rust-analyzer)

## コントリビューション

Issue や Pull Request を歓迎します！

## ライセンス

MIT License
