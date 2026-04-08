#!/bin/bash

# 贪吃蛇游戏部署脚本
# 使用GitHub Pages部署

set -e  # 遇到错误时退出

echo "🚀 开始部署贪吃蛇游戏到GitHub Pages"

# 检查是否在Git仓库中
if [ ! -d ".git" ]; then
    echo "❌ 当前目录不是Git仓库"
    echo "请先初始化Git仓库："
    echo "  git init"
    echo "  git add ."
    echo "  git commit -m 'Initial commit'"
    exit 1
fi

# 检查gh-pages是否安装
if ! command -v gh-pages &> /dev/null; then
    echo "📦 安装gh-pages..."
    npm install --save-dev gh-pages
fi

# 检查package.json中是否有deploy脚本
if ! grep -q '"deploy"' package.json; then
    echo "📝 添加deploy脚本到package.json..."
    # 备份package.json
    cp package.json package.json.bak

    # 使用Node.js添加脚本
    node <<EOF
const fs = require('fs');
const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
packageJson.scripts = packageJson.scripts || {};
packageJson.scripts.deploy = 'gh-pages -d .';
fs.writeFileSync('package.json', JSON.stringify(packageJson, null, 2));
EOF
    echo "✅ 已添加deploy脚本"
fi

# 部署
echo "🌐 部署到GitHub Pages..."
npm run deploy

echo "✅ 部署完成！"
echo "📢 你的游戏将在几分钟后生效："
echo "   https://<用户名>.github.io/<仓库名>/"
echo ""
echo "💡 提示："
echo "   - 如果使用自定义域名，请创建CNAME文件"
echo "   - 首次部署可能需要几分钟生效"
echo "   - 检查GitHub仓库的Settings → Pages确认部署状态"