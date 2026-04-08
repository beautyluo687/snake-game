import { GameConstants } from '../utils/constants.js';
import { drawRoundedRect, drawGrid, getSnakeColor } from '../utils/helpers.js';

export class GameRenderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.gridWidth = canvas.width / GameConstants.GRID_SIZE;
        this.gridHeight = canvas.height / GameConstants.GRID_SIZE;

        // 双缓冲：创建离屏Canvas
        this.offscreenCanvas = document.createElement('canvas');
        this.offscreenCanvas.width = canvas.width;
        this.offscreenCanvas.height = canvas.height;
        this.offscreenCtx = this.offscreenCanvas.getContext('2d');

        // 缓存上次渲染状态以优化
        this.lastRenderState = {
            snakePositions: [],
            foodPosition: null,
            score: 0,
            isPaused: false,
            isGameOver: false,
            speed: GameConstants.SPEEDS.NORMAL
        };

        // 性能优化标记
        this.needsFullRedraw = true;
        this.lastFrameTime = 0;
    }

    // 清除画布
    clear() {
        this.ctx.fillStyle = GameConstants.COLORS.BACKGROUND;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        this.offscreenCtx.fillStyle = GameConstants.COLORS.BACKGROUND;
        this.offscreenCtx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    // 绘制网格（如果启用）
    drawGridIfEnabled() {
        if (GameConstants.CONFIG.ENABLE_GRID) {
            drawGrid(
                this.offscreenCtx,
                this.canvas.width,
                this.canvas.height,
                GameConstants.GRID_SIZE
            );
        }
    }

    // 绘制蛇
    drawSnake(snake) {
        const segments = snake.getAllPositions();

        for (let i = 0; i < segments.length; i++) {
            const segment = segments[i];
            const color = getSnakeColor(i, segments.length);

            // 设置阴影（如果启用）
            if (GameConstants.CONFIG.ENABLE_SHADOWS) {
                this.offscreenCtx.shadowColor = color;
                this.offscreenCtx.shadowBlur = i === 0 ? 10 : 5;
            }

            this.offscreenCtx.fillStyle = color;
            drawRoundedRect(
                this.offscreenCtx,
                segment.x * GameConstants.GRID_SIZE,
                segment.y * GameConstants.GRID_SIZE,
                GameConstants.GRID_SIZE - 1,
                GameConstants.GRID_SIZE - 1,
                i === 0 ? 6 : 4 // 头部圆角更大
            );

            // 重置阴影
            if (GameConstants.CONFIG.ENABLE_SHADOWS) {
                this.offscreenCtx.shadowBlur = 0;
            }

            // 绘制眼睛（在头部）
            if (i === 0) {
                this.drawSnakeEyes(segment, snake.direction);
            }
        }
    }

    // 绘制蛇的眼睛
    drawSnakeEyes(headPosition, direction) {
        const { GRID_SIZE, DIRECTIONS } = GameConstants;
        const eyeSize = 3;
        const eyeOffset = 5;

        this.offscreenCtx.fillStyle = '#000000';

        const headX = headPosition.x * GRID_SIZE;
        const headY = headPosition.y * GRID_SIZE;

        // 根据方向调整眼睛位置
        let leftEyeX, leftEyeY, rightEyeX, rightEyeY;

        switch (direction) {
            case DIRECTIONS.UP:
                leftEyeX = headX + eyeOffset;
                leftEyeY = headY + eyeOffset;
                rightEyeX = headX + GRID_SIZE - eyeOffset - eyeSize;
                rightEyeY = headY + eyeOffset;
                break;
            case DIRECTIONS.DOWN:
                leftEyeX = headX + eyeOffset;
                leftEyeY = headY + GRID_SIZE - eyeOffset - eyeSize;
                rightEyeX = headX + GRID_SIZE - eyeOffset - eyeSize;
                rightEyeY = headY + GRID_SIZE - eyeOffset - eyeSize;
                break;
            case DIRECTIONS.LEFT:
                leftEyeX = headX + eyeOffset;
                leftEyeY = headY + eyeOffset;
                rightEyeX = headX + eyeOffset;
                rightEyeY = headY + GRID_SIZE - eyeOffset - eyeSize;
                break;
            case DIRECTIONS.RIGHT:
            default:
                leftEyeX = headX + GRID_SIZE - eyeOffset - eyeSize;
                leftEyeY = headY + eyeOffset;
                rightEyeX = headX + GRID_SIZE - eyeOffset - eyeSize;
                rightEyeY = headY + GRID_SIZE - eyeOffset - eyeSize;
                break;
        }

        // 绘制左眼
        drawRoundedRect(
            this.offscreenCtx,
            leftEyeX,
            leftEyeY,
            eyeSize,
            eyeSize,
            2
        );

        // 绘制右眼
        drawRoundedRect(
            this.offscreenCtx,
            rightEyeX,
            rightEyeY,
            eyeSize,
            eyeSize,
            2
        );
    }

    // 绘制食物
    drawFood(food) {
        const { GRID_SIZE } = GameConstants;
        const foodPosition = food.getPosition();
        const color = food.getColor();
        const radius = food.getRadius();

        // 设置阴影
        if (GameConstants.CONFIG.ENABLE_SHADOWS) {
            this.offscreenCtx.shadowColor = color;
            this.offscreenCtx.shadowBlur = 15;
        }

        this.offscreenCtx.fillStyle = color;
        drawRoundedRect(
            this.offscreenCtx,
            foodPosition.x * GRID_SIZE + (GRID_SIZE - radius) / 2,
            foodPosition.y * GRID_SIZE + (GRID_SIZE - radius) / 2,
            radius,
            radius,
            radius / 2
        );

        // 重置阴影
        if (GameConstants.CONFIG.ENABLE_SHADOWS) {
            this.offscreenCtx.shadowBlur = 0;
        }

        // 如果是特殊食物，添加发光效果
        if (food.isSpecial) {
            this.drawFoodGlow(foodPosition, radius);
        }
    }

    // 绘制食物发光效果
    drawFoodGlow(position, radius) {
        const { GRID_SIZE } = GameConstants;
        const x = position.x * GRID_SIZE + GRID_SIZE / 2;
        const y = position.y * GRID_SIZE + GRID_SIZE / 2;

        // 创建发光渐变
        const gradient = this.offscreenCtx.createRadialGradient(
            x, y, radius / 2,
            x, y, radius * 1.5
        );
        gradient.addColorStop(0, 'rgba(255, 215, 0, 0.8)');
        gradient.addColorStop(1, 'rgba(255, 215, 0, 0)');

        this.offscreenCtx.fillStyle = gradient;
        this.offscreenCtx.beginPath();
        this.offscreenCtx.arc(x, y, radius * 1.5, 0, Math.PI * 2);
        this.offscreenCtx.fill();
    }

    // 绘制游戏UI（分数、状态等）
    drawUI(score, highScore, speed, gameState) {
        const { COLORS, GAME_STATES } = GameConstants;
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;

        // 只在需要时绘制UI
        if (gameState === GAME_STATES.GAME_OVER) {
            this.drawGameOver(score, centerX, centerY);
        } else if (gameState === GAME_STATES.PAUSED) {
            this.drawPaused(centerX, centerY);
        }

        // 绘制分数信息（始终显示）
        this.drawScoreInfo(score, highScore, speed);
    }

    // 绘制游戏结束画面
    drawGameOver(score, centerX, centerY) {
        const { COLORS } = GameConstants;

        // 半透明覆盖层
        this.offscreenCtx.fillStyle = COLORS.OVERLAY;
        this.offscreenCtx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // 游戏结束文字
        this.offscreenCtx.shadowColor = 'rgba(0, 0, 0, 0.8)';
        this.offscreenCtx.shadowBlur = 10;
        this.offscreenCtx.font = 'bold 48px "Segoe UI", sans-serif';
        this.offscreenCtx.fillStyle = COLORS.GAME_OVER_TEXT;
        this.offscreenCtx.textAlign = 'center';
        this.offscreenCtx.fillText('GAME OVER', centerX, centerY - 30);

        // 分数
        this.offscreenCtx.font = '24px "Segoe UI", sans-serif';
        this.offscreenCtx.fillStyle = COLORS.TEXT_PRIMARY;
        this.offscreenCtx.fillText(`Score: ${score}`, centerX, centerY + 30);

        // 提示信息
        this.offscreenCtx.font = '18px "Segoe UI", sans-serif';
        this.offscreenCtx.fillStyle = COLORS.TEXT_SECONDARY;
        this.offscreenCtx.fillText('Press "Reset" to play again', centerX, centerY + 70);

        this.offscreenCtx.shadowBlur = 0;
    }

    // 绘制暂停画面
    drawPaused(centerX, centerY) {
        const { COLORS } = GameConstants;

        // 半透明覆盖层
        this.offscreenCtx.fillStyle = COLORS.OVERLAY;
        this.offscreenCtx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // 暂停文字
        this.offscreenCtx.shadowColor = 'rgba(0, 0, 0, 0.8)';
        this.offscreenCtx.shadowBlur = 10;
        this.offscreenCtx.font = 'bold 48px "Segoe UI", sans-serif';
        this.offscreenCtx.fillStyle = COLORS.PAUSED_TEXT;
        this.offscreenCtx.textAlign = 'center';
        this.offscreenCtx.fillText('PAUSED', centerX, centerY);
        this.offscreenCtx.shadowBlur = 0;
    }

    // 绘制分数信息
    drawScoreInfo(score, highScore, speed) {
        const { COLORS } = GameConstants;
        const infoY = 30;

        // 分数
        this.offscreenCtx.font = '16px "Segoe UI", sans-serif';
        this.offscreenCtx.fillStyle = COLORS.TEXT_SECONDARY;
        this.offscreenCtx.textAlign = 'left';
        this.offscreenCtx.fillText(`Score: ${score}`, 20, infoY);

        // 最高分
        this.offscreenCtx.textAlign = 'center';
        this.offscreenCtx.fillText(`High Score: ${highScore}`, this.canvas.width / 2, infoY);

        // 速度
        this.offscreenCtx.textAlign = 'right';
        this.offscreenCtx.fillText(`Speed: ${this.getSpeedName(speed)}`, this.canvas.width - 20, infoY);
    }

    // 获取速度名称
    getSpeedName(speed) {
        const { SPEEDS } = GameConstants;
        if (speed === SPEEDS.SLOW) return 'Slow';
        if (speed === SPEEDS.NORMAL) return 'Normal';
        if (speed === SPEEDS.FAST) return 'Fast';
        return 'Custom';
    }

    // 主渲染方法
    render(snake, food, score, highScore, speed, gameState) {
        const currentTime = performance.now();
        const timeSinceLastFrame = currentTime - this.lastFrameTime;

        // 限制帧率（最大60 FPS）
        if (timeSinceLastFrame < 16) { // ~60 FPS
            return;
        }

        this.lastFrameTime = currentTime;

        // 检查是否需要完全重绘
        const currentState = {
            snakePositions: snake.getAllPositions(),
            foodPosition: food.getPosition(),
            score,
            isPaused: gameState === GameConstants.GAME_STATES.PAUSED,
            isGameOver: gameState === GameConstants.GAME_STATES.GAME_OVER,
            speed
        };

        // 如果状态变化或需要完全重绘，更新离屏Canvas
        if (this.needsFullRedraw || this.hasStateChanged(currentState)) {
            // 清除离屏Canvas
            this.offscreenCtx.fillStyle = GameConstants.COLORS.BACKGROUND;
            this.offscreenCtx.fillRect(0, 0, this.canvas.width, this.canvas.height);

            // 绘制网格
            this.drawGridIfEnabled();

            // 绘制游戏元素
            this.drawSnake(snake);
            this.drawFood(food);

            this.needsFullRedraw = false;
            this.lastRenderState = currentState;
        }

        // 将离屏Canvas复制到主Canvas
        this.ctx.drawImage(this.offscreenCanvas, 0, 0);

        // 绘制UI（在顶层）
        this.drawUI(score, highScore, speed, gameState);
    }

    // 检查状态是否变化
    hasStateChanged(newState) {
        const oldState = this.lastRenderState;

        // 检查蛇位置变化
        if (newState.snakePositions.length !== oldState.snakePositions.length) {
            return true;
        }

        for (let i = 0; i < newState.snakePositions.length; i++) {
            if (newState.snakePositions[i].x !== oldState.snakePositions[i]?.x ||
                newState.snakePositions[i].y !== oldState.snakePositions[i]?.y) {
                return true;
            }
        }

        // 检查食物位置变化
        if (newState.foodPosition.x !== oldState.foodPosition?.x ||
            newState.foodPosition.y !== oldState.foodPosition?.y) {
            return true;
        }

        // 检查游戏状态变化
        if (newState.isPaused !== oldState.isPaused ||
            newState.isGameOver !== oldState.isGameOver) {
            return true;
        }

        return false;
    }

    // 强制完全重绘
    forceRedraw() {
        this.needsFullRedraw = true;
    }

    // 调整画布大小
    resize(width, height) {
        this.canvas.width = width;
        this.canvas.height = height;
        this.offscreenCanvas.width = width;
        this.offscreenCanvas.height = height;
        this.gridWidth = width / GameConstants.GRID_SIZE;
        this.gridHeight = height / GameConstants.GRID_SIZE;
        this.forceRedraw();
    }

    // 获取画布上下文
    getContext() {
        return this.ctx;
    }

    // 获取离屏画布上下文
    getOffscreenContext() {
        return this.offscreenCtx;
    }
}

export default GameRenderer;