# Windows 构建脚本
# 请在 Windows 系统上运行此脚本

Write-Host "音乐播放器 Windows 构建脚本" -ForegroundColor Green
Write-Host "================================" -ForegroundColor Green

# 检查 Node.js
Write-Host "检查 Node.js..." -ForegroundColor Yellow
if (Get-Command node -ErrorAction SilentlyContinue) {
    $nodeVersion = node --version
    Write-Host "✅ Node.js 已安装: $nodeVersion" -ForegroundColor Green
} else {
    Write-Host "❌ 未找到 Node.js，请先安装 Node.js" -ForegroundColor Red
    Write-Host "安装命令: winget install OpenJS.NodeJS" -ForegroundColor Cyan
    exit 1
}

# 检查 Yarn
Write-Host "检查 Yarn..." -ForegroundColor Yellow
if (Get-Command yarn -ErrorAction SilentlyContinue) {
    $yarnVersion = yarn --version
    Write-Host "✅ Yarn 已安装: $yarnVersion" -ForegroundColor Green
} else {
    Write-Host "❌ 未找到 Yarn，请先安装 Yarn" -ForegroundColor Red
    Write-Host "安装命令: winget install Yarn.Yarn" -ForegroundColor Cyan
    exit 1
}

# 检查 Rust
Write-Host "检查 Rust..." -ForegroundColor Yellow
if (Get-Command rustc -ErrorAction SilentlyContinue) {
    $rustVersion = rustc --version
    Write-Host "✅ Rust 已安装: $rustVersion" -ForegroundColor Green
} else {
    Write-Host "❌ 未找到 Rust，请先安装 Rust" -ForegroundColor Red
    Write-Host "安装命令: winget install Rustlang.Rustup" -ForegroundColor Cyan
    exit 1
}

# 检查 Visual Studio Build Tools
Write-Host "检查 Visual Studio Build Tools..." -ForegroundColor Yellow
$vsInstalled = $false
try {
    $vswhere = "${env:ProgramFiles(x86)}\Microsoft Visual Studio\Installer\vswhere.exe"
    if (Test-Path $vswhere) {
        $vsInfo = & $vswhere -latest -products * -requires Microsoft.VisualStudio.Component.VC.Tools.x86.x64
        if ($vsInfo) {
            Write-Host "✅ Visual Studio Build Tools 已安装" -ForegroundColor Green
            $vsInstalled = $true
        }
    }
} catch {
    # 忽略错误
}

if (-not $vsInstalled) {
    Write-Host "⚠️  未检测到 Visual Studio Build Tools" -ForegroundColor Yellow
    Write-Host "如果构建失败，请安装: winget install Microsoft.VisualStudio.2022.BuildTools" -ForegroundColor Cyan
}

Write-Host ""
Write-Host "开始构建..." -ForegroundColor Green
Write-Host "=============" -ForegroundColor Green

# 安装依赖
Write-Host "安装前端依赖..." -ForegroundColor Yellow
try {
    yarn install
    Write-Host "✅ 前端依赖安装完成" -ForegroundColor Green
} catch {
    Write-Host "❌ 前端依赖安装失败" -ForegroundColor Red
    exit 1
}

# 构建应用
Write-Host "构建应用..." -ForegroundColor Yellow
try {
    npm run tauri build
    Write-Host "✅ 应用构建完成" -ForegroundColor Green
} catch {
    Write-Host "❌ 应用构建失败" -ForegroundColor Red
    Write-Host "请检查错误信息并确保所有依赖已正确安装" -ForegroundColor Yellow
    exit 1
}

# 检查构建结果
Write-Host ""
Write-Host "检查构建结果..." -ForegroundColor Green
Write-Host "================" -ForegroundColor Green

$bundlePath = "src-tauri\target\release\bundle"
if (Test-Path $bundlePath) {
    Write-Host "构建文件位置:" -ForegroundColor Cyan
    
    # 查找 MSI 文件
    $msiFiles = Get-ChildItem -Path $bundlePath -Recurse -Filter "*.msi"
    if ($msiFiles) {
        foreach ($file in $msiFiles) {
            Write-Host "📦 MSI 安装包: $($file.FullName)" -ForegroundColor Green
        }
    }
    
    # 查找 EXE 文件
    $exeFiles = Get-ChildItem -Path $bundlePath -Recurse -Filter "*setup.exe"
    if ($exeFiles) {
        foreach ($file in $exeFiles) {
            Write-Host "📦 EXE 安装程序: $($file.FullName)" -ForegroundColor Green
        }
    }
    
    # 创建发布文件夹
    $releasePath = "releases"
    if (-not (Test-Path $releasePath)) {
        New-Item -ItemType Directory -Path $releasePath | Out-Null
    }
    
    # 复制文件到发布文件夹
    if ($msiFiles) {
        foreach ($file in $msiFiles) {
            Copy-Item $file.FullName -Destination $releasePath
            Write-Host "✅ 已复制到 releases 文件夹: $($file.Name)" -ForegroundColor Green
        }
    }
    
    if ($exeFiles) {
        foreach ($file in $exeFiles) {
            Copy-Item $file.FullName -Destination $releasePath
            Write-Host "✅ 已复制到 releases 文件夹: $($file.Name)" -ForegroundColor Green
        }
    }
    
} else {
    Write-Host "❌ 未找到构建文件" -ForegroundColor Red
}

Write-Host ""
Write-Host "构建完成！" -ForegroundColor Green
Write-Host "=========" -ForegroundColor Green
Write-Host "请在 'releases' 文件夹中查看生成的安装包" -ForegroundColor Cyan
