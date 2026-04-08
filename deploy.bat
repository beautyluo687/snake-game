@echo off
REM 贪吃蛇游戏部署脚本（Windows版本）
REM 使用GitHub Pages部署

echo 🚀 开始部署贪吃蛇游戏到GitHub Pages

REM 检查是否在Git仓库中
if not exist ".git" (
    echo ❌ 当前目录不是Git仓库
    echo 请先初始化Git仓库：
    echo   git init
    echo   git add .
    echo   git commit -m "Initial commit"
    exit /b 1
)

REM 检查Node.js是否安装
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ Node.js未安装
    echo 请从 https://nodejs.org/ 下载并安装Node.js
    exit /b 1
)

REM 检查gh-pages是否安装
call npm list -g gh-pages >nul 2>nul
if %errorlevel% neq 0 (
    echo 📦 安装gh-pages...
    npm install --save-dev gh-pages
)

REM 检查package.json中是否有deploy脚本
findstr /C:"\"deploy\"" package.json >nul
if %errorlevel% neq 0 (
    echo 📝 添加deploy脚本到package.json...

    REM 使用PowerShell添加脚本
    powershell -Command "
    \$packageJson = Get-Content 'package.json' -Raw | ConvertFrom-Json
    if (-not \$packageJson.scripts) { \$packageJson | Add-Member -Type NoteProperty -Name 'scripts' -Value @{} }
    \$packageJson.scripts.deploy = 'gh-pages -d .'
    \$packageJson | ConvertTo-Json -Depth 10 | Set-Content 'package.json'
    "
    echo ✅ 已添加deploy脚本
)

REM 部署
echo 🌐 部署到GitHub Pages...
call npm run deploy

echo ✅ 部署完成！
echo 📢 你的游戏将在几分钟后生效：
echo    https://^<用户名^>.github.io/^<仓库名^>/
echo.
echo 💡 提示：
echo    - 如果使用自定义域名，请创建CNAME文件
echo    - 首次部署可能需要几分钟生效
echo    - 检查GitHub仓库的Settings → Pages确认部署状态

pause