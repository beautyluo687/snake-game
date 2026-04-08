# 部署指南

## 部署到GitHub Pages

### 前提条件
1. GitHub账户
2. Git已安装并配置
3. Node.js（可选，用于使用gh-pages）

### 方法1：使用GitHub网页界面（最简单）
1. 在GitHub上创建新仓库，例如 `snake-game`
2. 将所有文件上传到仓库
3. 进入仓库 **Settings** → **Pages**
4. 配置：
   - **Source**: `Deploy from a branch`
   - **Branch**: `main` (或你的主分支)
   - **Folder**: `/` (根目录)
5. 点击 **Save**
6. 等待几分钟，访问 `https://<用户名>.github.io/snake-game/`

### 方法2：使用命令行
```bash
# 1. 初始化Git仓库
git init
git add .
git commit -m "Initial commit: Snake Game"

# 2. 连接到GitHub仓库
git remote add origin https://github.com/<用户名>/<仓库名>.git
git branch -M main
git push -u origin main

# 3. 启用GitHub Pages（通过网页界面）
#    进入仓库 Settings → Pages
#    选择 main 分支和根目录
```

### 方法3：使用gh-pages工具（推荐）
```bash
# 1. 安装gh-pages
npm install --save-dev gh-pages

# 2. 确保package.json中有deploy脚本
#    如果使用本项目的package.json，已包含该脚本

# 3. 部署
npm run deploy

# 4. 或在Windows上使用部署脚本
deploy.bat
```

### 方法4：使用docs文件夹
1. 将项目文件复制到 `docs/` 文件夹
2. 推送到GitHub仓库
3. 在仓库设置中选择 `/docs` 文件夹作为源

## 自定义域名
1. 在仓库根目录创建 `CNAME` 文件
2. 在文件中写入你的域名，例如：`snake.yourdomain.com`
3. 在DNS提供商处配置CNAME记录，指向 `<用户名>.github.io`
4. 推送到GitHub仓库

## 故障排除

### 页面显示404
- 等待几分钟让GitHub Pages生效
- 检查仓库设置中Pages配置是否正确
- 确保文件在正确分支和目录

### 游戏无法加载
- 检查浏览器控制台错误
- 确保使用支持ES6模块的现代浏览器
- 检查文件路径是否正确

### 样式或脚本未加载
- 检查CSS和JS文件路径
- 确保文件已上传到正确位置
- 清除浏览器缓存

## 更新部署
```bash
# 1. 更新代码
git add .
git commit -m "更新描述"

# 2. 推送到GitHub
git push origin main

# 3. 如果使用gh-pages
npm run deploy
```

## 性能优化建议
1. 启用GitHub Pages的CDN缓存
2. 使用浏览器缓存策略
3. 压缩图片和资源（如果有）

## 监控
- 访问GitHub仓库的 **Settings** → **Pages** 查看部署状态
- 使用浏览器开发者工具检查控制台错误
- 测试不同设备和浏览器