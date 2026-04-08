import { GameConstants } from '../utils/constants.js';
import { Snake } from './Snake.js';
import { Food } from './Food.js';
import { GameRenderer } from './GameRenderer.js';
import { InputHandler } from './InputHandler.js';
import { saveToLocalStorage, loadFromLocalStorage } from '../utils/helpers.js';

export class SnakeGame {
    constructor(canvas, config = {}) {
        // 画布和配置
        this.canvas = canvas;
        this.config = { ...GameConstants.CONFIG, ...config };

        // 游戏组件
        this.snake = null;
        this.food = null;
        this.renderer = null;
        this.inputHandler = null;

        // 游戏状态
        this.state = GameConstants.GAME_STATES.NOT_STARTED;
        this.score = 0;
        this.highScore = this.loadHighScore();
        this.speed = GameConstants.SPEEDS[GameConstants.CONFIG.DEFAULT_SPEED];

        // 游戏循环
        this.lastTime = 0;
        this.accumulator = 0;
        this.timeStep = 1000 / 60; // 60 FPS
        this.animationFrameId = null;
        this.isRunning = false;

        // 性能监控
        this.frameCount = 0;
        this.lastFpsUpdate = 0;
        this.currentFps = 0;

        // DOM元素引用（将在init中设置）
        this.scoreElement = null;
        this.highScoreElement = null;
        this.speedElement = null;
        this.startBtn = null;
        this.pauseBtn = null;
        this.resetBtn = null;
        this.slowBtn = null;
        this.normalBtn = null;
        this.fastBtn = null;

        // 初始化游戏
        this.init();
    }

    // 初始化游戏
    init() {
        // 计算网格尺寸
        const gridWidth = Math.floor(this.canvas.width / GameConstants.GRID_SIZE);
        const gridHeight = Math.floor(this.canvas.height / GameConstants.GRID_SIZE);

        // 初始化游戏组件
        this.snake = new Snake();
        this.food = new Food(gridWidth, gridHeight);
        this.renderer = new GameRenderer(this.canvas);
        this.inputHandler = new InputHandler(this);

        // 生成初始食物（确保不在蛇身上）
        this.food.generate(this.snake.getAllPositions());

        // 初始渲染
        this.renderer.render(
            this.snake,
            this.food,
            this.score,
            this.highScore,
            this.speed,
            this.state
        );
    }

    // 启动游戏
    start() {
        if (this.state !== GameConstants.GAME_STATES.NOT_STARTED &&
            this.state !== GameConstants.GAME_STATES.GAME_OVER) {
            return;
        }

        // 重置游戏状态
        if (this.state === GameConstants.GAME_STATES.GAME_OVER) {
            this.reset();
        }

        this.state = GameConstants.GAME_STATES.PLAYING;
        this.lastTime = performance.now();
        this.isRunning = true;

        // 开始游戏循环
        this.gameLoop();

        // 更新UI
        this.updateUI();
    }

    // 暂停游戏
    pause() {
        if (this.state !== GameConstants.GAME_STATES.PLAYING) return;

        this.state = GameConstants.GAME_STATES.PAUSED;
        this.isRunning = false;

        if (this.animationFrameId) {
            cancelAnimationFrame(this.animationFrameId);
            this.animationFrameId = null;
        }

        // 更新UI
        this.updateUI();

        // 强制重绘以显示暂停画面
        this.renderer.forceRedraw();
        this.render();
    }

    // 继续游戏
    resume() {
        if (this.state !== GameConstants.GAME_STATES.PAUSED) return;

        this.state = GameConstants.GAME_STATES.PLAYING;
        this.lastTime = performance.now();
        this.isRunning = true;

        // 恢复游戏循环
        this.gameLoop();

        // 更新UI
        this.updateUI();
    }

    // 重置游戏
    reset() {
        // 停止游戏循环
        this.isRunning = false;
        if (this.animationFrameId) {
            cancelAnimationFrame(this.animationFrameId);
            this.animationFrameId = null;
        }

        // 重置游戏状态
        this.state = GameConstants.GAME_STATES.NOT_STARTED;
        this.score = 0;
        this.speed = GameConstants.SPEEDS[GameConstants.CONFIG.DEFAULT_SPEED];

        // 重置游戏组件
        this.snake.reset();
        this.food.generate(this.snake.getAllPositions());

        // 重置渲染器
        this.renderer.forceRedraw();

        // 更新UI
        this.updateUI();

        // 初始渲染
        this.render();
    }

    // 游戏主循环
    gameLoop(currentTime = performance.now()) {
        if (!this.isRunning) return;

        // 计算时间增量
        const deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;

        // 固定时间步长更新
        this.accumulator += deltaTime;
        while (this.accumulator >= this.timeStep) {
            this.update(this.timeStep);
            this.accumulator -= this.timeStep;
        }

        // 渲染
        this.render();

        // 继续循环
        this.animationFrameId = requestAnimationFrame(this.gameLoop.bind(this));

        // 更新FPS计数
        this.updateFps(currentTime);
    }

    // 更新游戏状态
    update(deltaTime) {
        if (this.state !== GameConstants.GAME_STATES.PLAYING) return;

        // 更新蛇的位置
        this.snake.update();

        // 检查墙壁碰撞
        const gridWidth = Math.floor(this.canvas.width / GameConstants.GRID_SIZE);
        const gridHeight = Math.floor(this.canvas.height / GameConstants.GRID_SIZE);

        if (this.snake.checkWallCollision(gridWidth, gridHeight)) {
            this.gameOver();
            return;
        }

        // 检查自身碰撞
        if (this.snake.checkSelfCollision()) {
            this.gameOver();
            return;
        }

        // 检查食物碰撞
        if (this.snake.checkFoodCollision(this.food.getPosition())) {
            this.eatFood();
        }
    }

    // 渲染游戏
    render() {
        this.renderer.render(
            this.snake,
            this.food,
            this.score,
            this.highScore,
            this.speed,
            this.state
        );
    }

    // 吃食物
    eatFood() {
        // 增加分数
        const points = this.food.getScoreValue();
        this.score += points;

        // 更新最高分
        if (this.score > this.highScore) {
            this.highScore = this.score;
            this.saveHighScore();
        }

        // 蛇增长
        this.snake.grow();

        // 生成新食物
        this.food.generate(this.snake.getAllPositions());

        // 更新UI
        this.updateUI();
    }

    // 游戏结束
    gameOver() {
        this.state = GameConstants.GAME_STATES.GAME_OVER;
        this.isRunning = false;

        if (this.animationFrameId) {
            cancelAnimationFrame(this.animationFrameId);
            this.animationFrameId = null;
        }

        // 更新UI
        this.updateUI();

        // 强制重绘以显示游戏结束画面
        this.renderer.forceRedraw();
        this.render();
    }

    // 改变蛇的方向
    changeDirection(direction) {
        if (this.state === GameConstants.GAME_STATES.PLAYING) {
            this.snake.setDirection(direction);
        }
    }

    // 设置游戏速度
    setSpeed(speed) {
        this.speed = speed;
        this.updateUI();
    }

    // 设置DOM元素引用
    setDOMElements(elements) {
        this.scoreElement = elements.scoreElement;
        this.highScoreElement = elements.highScoreElement;
        this.speedElement = elements.speedElement;
        this.startBtn = elements.startBtn;
        this.pauseBtn = elements.pauseBtn;
        this.resetBtn = elements.resetBtn;
        this.slowBtn = elements.slowBtn;
        this.normalBtn = elements.normalBtn;
        this.fastBtn = elements.fastBtn;

        // 初始化输入处理器的按钮
        if (this.inputHandler) {
            this.inputHandler.initButtons(
                this.startBtn,
                this.pauseBtn,
                this.resetBtn,
                this.slowBtn,
                this.normalBtn,
                this.fastBtn
            );
        }

        // 初始UI更新
        this.updateUI();
    }

    // 更新UI显示
    updateUI() {
        // 更新分数显示
        if (this.scoreElement) {
            this.scoreElement.textContent = this.score;
        }

        if (this.highScoreElement) {
            this.highScoreElement.textContent = this.highScore;
        }

        // 更新速度显示
        if (this.speedElement) {
            this.speedElement.textContent = this.getSpeedName();
        }

        // 更新按钮状态
        if (this.inputHandler) {
            this.inputHandler.updateButtonStates();
        }
    }

    // 获取速度名称
    getSpeedName() {
        const { SPEEDS } = GameConstants;
        if (this.speed === SPEEDS.SLOW) return 'Slow';
        if (this.speed === SPEEDS.NORMAL) return 'Normal';
        if (this.speed === SPEEDS.FAST) return 'Fast';
        return 'Custom';
    }

    // 加载最高分
    loadHighScore() {
        const saved = loadFromLocalStorage(
            GameConstants.STORAGE_KEYS.HIGH_SCORE,
            0
        );
        return typeof saved === 'number' ? saved : 0;
    }

    // 保存最高分
    saveHighScore() {
        saveToLocalStorage(GameConstants.STORAGE_KEYS.HIGH_SCORE, this.highScore);
    }

    // 更新FPS计数
    updateFps(currentTime) {
        this.frameCount++;

        if (currentTime - this.lastFpsUpdate >= 1000) {
            this.currentFps = this.frameCount;
            this.frameCount = 0;
            this.lastFpsUpdate = currentTime;

            // 调试信息
            if (this.config.debug) {
                console.log(`FPS: ${this.currentFps}`);
            }
        }
    }

    // 获取游戏状态
    getState() {
        return {
            state: this.state,
            score: this.score,
            highScore: this.highScore,
            speed: this.speed,
            snakeLength: this.snake.length,
            foodPosition: this.food.getPosition(),
            fps: this.currentFps
        };
    }

    // 导出游戏状态（用于保存）
    exportState() {
        return {
            snake: this.snake.exportState(),
            food: this.food.exportState(),
            score: this.score,
            highScore: this.highScore,
            speed: this.speed,
            state: this.state,
            config: this.config
        };
    }

    // 导入游戏状态
    importState(state) {
        this.snake.importState(state.snake);
        this.food.importState(state.food);
        this.score = state.score;
        this.highScore = state.highScore;
        this.speed = state.speed;
        this.state = state.state;
        this.config = { ...this.config, ...state.config };

        this.updateUI();
        this.renderer.forceRedraw();
        this.render();
    }

    // 调整画布大小
    resize(width, height) {
        this.canvas.width = width;
        this.canvas.height = height;

        // 更新食物网格尺寸
        const gridWidth = Math.floor(width / GameConstants.GRID_SIZE);
        const gridHeight = Math.floor(height / GameConstants.GRID_SIZE);
        this.food.setGridSize(gridWidth, gridHeight);

        // 更新渲染器
        this.renderer.resize(width, height);

        // 重新渲染
        this.renderer.forceRedraw();
        this.render();
    }

    // 清理资源
    destroy() {
        this.isRunning = false;

        if (this.animationFrameId) {
            cancelAnimationFrame(this.animationFrameId);
            this.animationFrameId = null;
        }

        if (this.inputHandler) {
            this.inputHandler.cleanup();
            this.inputHandler = null;
        }

        // 清理引用
        this.snake = null;
        this.food = null;
        this.renderer = null;
    }
}

export default SnakeGame;