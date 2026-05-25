@echo off
chcp 65001 >nul
title AI 降重助手

echo.
echo  ╔══════════════════════════╗
echo  ║     AI 降重助手        ║
echo  ║  正在启动，请稍候...    ║
echo  ╚══════════════════════════╝
echo.

cd /d "%~dp0"

where node >nul 2>&1
if %errorlevel% neq 0 (
    echo [错误] 未找到 Node.js，请先安装 Node.js
    echo 下载地址: https://nodejs.org
    pause
    exit /b 1
)

if not exist node_modules (
    echo [首次运行] 正在安装依赖，可能需要几分钟...
    call npm install
)

echo [启动] 正在启动服务...
echo 启动后请打开浏览器访问: http://localhost:5173
echo 按 Ctrl+C 可停止服务
echo.

call npm run dev

pause
