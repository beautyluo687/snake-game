# 贪吃蛇游戏 - HTML5 Canvas

一个使用现代Web技术构建的经典贪吃蛇游戏，采用HTML5 Canvas、ES6+ JavaScript和CSS3实现。

## 功能特点

- 🎮 **经典游戏玩法**：控制蛇吃食物，增长身体，避免碰撞
- ⚡ **高性能渲染**：使用requestAnimationFrame和双缓冲技术
- 📱 **响应式设计**：适配桌面和移动设备
- 👆 **触摸支持**：移动设备上支持滑动控制
- 🎨 **现代化UI**：CSS渐变、阴影和动画效果
- 🏆 **分数系统**：本地保存最高分记录
- ⚙️ **可配置速度**：三种游戏速度选择

## 技术栈

- **HTML5 Canvas**：游戏图形渲染
- **ES6+ JavaScript**：模块化、类基础架构
- **CSS3**：响应式设计、CSS变量、现代效果
- **原生API**：不依赖任何框架

## 快速开始

### 在线体验
游戏已部署到GitHub Pages：[点击体验](https://用户名.github.io/仓库名/)

### 本地运行
1. 克隆仓库：
```bash
git clone https://github.com/用户名/仓库名.git
cd 仓库名
```

2. 打开游戏：
- 直接双击 `index.html` 文件
- 或使用本地服务器（推荐）：
```bash
# 使用Python
python -m http.server 8000

# 使用Node.js
npx serve .
```

3. 在浏览器中访问 `http://localhost:8000`

## 游戏控制

### 桌面控制
- **方向键** (↑, ↓, ←, →)：控制蛇的移动方向
- **空格键**：暂停/继续游戏
- **ESC键**：重置游戏

### 移动控制
- **滑动**：向滑动方向移动蛇

### 按钮控制
- **Start Game**：开始游戏
- **Pause/Resume**：暂停/继续游戏
- **Reset**：重置游戏
- **Speed Controls**：调节游戏速度（慢/正常/快）

## 游戏规则

1. 使用方向键或滑动控制蛇的移动方向
2. 吃红色食物增加分数和蛇的长度
3. 金色食物为特殊食物，提供额外分数
4. 撞到墙壁或自己的身体游戏结束
5. 分数越高，游戏难度越大

## 项目结构

```
snake-game/
├── index.html              # 游戏主页面
├── css/
│   └── style.css          # 样式文件（CSS变量、响应式设计）
├── js/
│   ├── main.js            # 应用入口点
│   ├── game/
│   │   ├── SnakeGame.js   # 主游戏控制器
│   │   ├── Snake.js       # 蛇的移动和碰撞逻辑
│   │   ├── Food.js        # 食物生成和管理
│   │   ├── GameRenderer.js # Canvas渲染优化
│   │   └── InputHandler.js # 输入处理
│   └── utils/
│       ├── constants.js   # 游戏常量配置
│       └── helpers.js     # 工具函数库
├── .gitignore             # Git忽略配置
└── README.md             # 项目说明
```

## 部署到GitHub Pages

### 方法1：使用docs文件夹
1. 将项目文件复制到 `docs/` 文件夹
2. 在GitHub仓库设置中：
   - 进入 **Settings** → **Pages**
   - 选择 **Source**: `Deploy from a branch`
   - 选择分支：`main`（或你的主分支）
   - 选择文件夹：`/docs`
   - 点击 **Save**

### 方法2：使用gh-pages分支
1. 安装gh-pages：
```bash
npm install --save-dev gh-pages
```

2. 添加部署脚本到package.json：
```json
"scripts": {
  "deploy": "gh-pages -d ."
}
```

3. 部署：
```bash
npm run deploy
```

### 方法3：直接推送到主分支
1. 确保所有文件在根目录
2. 在GitHub仓库设置中：
   - 进入 **Settings** → **Pages**
   - 选择 **Source**: `Deploy from a branch`
   - 选择分支：`main`（或你的主分支）
   - 选择文件夹：`/`（根目录）
   - 点击 **Save**

## 开发指南

### 代码架构
游戏采用模块化类基础架构：
- `SnakeGame`：游戏主控制器，管理游戏状态和循环
- `Snake`：蛇的移动、生长和碰撞检测
- `Food`：食物生成和管理
- `GameRenderer`：Canvas渲染和性能优化
- `InputHandler`：键盘和触摸输入处理

### 添加新功能
1. **新游戏模式**：
   - 修改 `SnakeGame` 类中的游戏逻辑
   - 添加新的配置选项到 `constants.js`

2. **视觉增强**：
   - 修改 `GameRenderer` 类中的绘制方法
   - 更新 `style.css` 中的样式变量

3. **性能优化**：
   - 优化 `GameRenderer` 中的渲染逻辑
   - 使用离屏Canvas和图像缓存

### 测试
游戏主要手动测试：
1. 桌面浏览器测试（Chrome、Firefox、Safari、Edge）
2. 移动设备测试（iOS Safari、Android Chrome）
3. 触摸控制测试
4. 响应式设计测试

## 浏览器支持

- Chrome 60+
- Firefox 55+
- Safari 11+
- Edge 79+
- iOS Safari 11+
- Android Chrome 60+

需要ES6模块支持，旧版浏览器可能无法正常运行。

## 性能特性

- 🚀 **60 FPS游戏循环**：使用requestAnimationFrame
- 🖼️ **双缓冲渲染**：减少Canvas重绘
- 🎯 **脏矩形优化**：只重绘变化区域
- 💾 **内存管理**：对象池和缓存机制

## 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详细信息。

## 贡献

欢迎提交问题和拉取请求！

1. Fork 项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开拉取请求

## 致谢

- 游戏灵感来自经典的贪吃蛇游戏
- 使用Font Awesome图标库
- 感谢所有测试者和贡献者

## 联系

如有问题或建议，请通过GitHub Issues联系。

---
**Enjoy the game!** 🐍