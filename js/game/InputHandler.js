import { GameConstants } from '../utils/constants.js';
import { throttle } from '../utils/helpers.js';

export class InputHandler {
    constructor(game) {
        this.game = game;
        this.keys = new Set();
        this.touchStartX = 0;
        this.touchStartY = 0;
        this.minSwipeDistance = 30; // 最小滑动距离

        // 节流输入处理
        this.handleKeyInput = throttle(this.handleKeyInput.bind(this), 100);
        this.handleSwipe = throttle(this.handleSwipe.bind(this), 200);

        this.setupEventListeners();
    }

    // 设置事件监听器
    setupEventListeners() {
        // 键盘控制
        document.addEventListener('keydown', this.handleKeyDown.bind(this));
        document.addEventListener('keyup', this.handleKeyUp.bind(this));

        // 按钮控制
        this.setupButtonListeners();

        // 触摸控制（如果启用）
        if (GameConstants.CONFIG.ENABLE_TOUCH_CONTROLS) {
            this.setupTouchListeners();
        }
    }

    // 处理键盘按下
    handleKeyDown(event) {
        // 防止默认行为（如空格键滚动页面）
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) {
            event.preventDefault();
        }

        this.keys.add(event.key);
        this.handleKeyInput();
    }

    // 处理键盘释放
    handleKeyUp(event) {
        this.keys.delete(event.key);
    }

    // 处理键盘输入
    handleKeyInput() {
        const { DIRECTIONS, GAME_STATES } = GameConstants;

        // 方向控制
        if (this.keys.has('ArrowUp')) {
            this.game.changeDirection(DIRECTIONS.UP);
        } else if (this.keys.has('ArrowDown')) {
            this.game.changeDirection(DIRECTIONS.DOWN);
        } else if (this.keys.has('ArrowLeft')) {
            this.game.changeDirection(DIRECTIONS.LEFT);
        } else if (this.keys.has('ArrowRight')) {
            this.game.changeDirection(DIRECTIONS.RIGHT);
        }

        // 空格键：暂停/继续
        if (this.keys.has(' ')) {
            if (this.game.state === GAME_STATES.PLAYING) {
                this.game.pause();
            } else if (this.game.state === GAME_STATES.PAUSED) {
                this.game.resume();
            }
        }

        // Escape键：重置游戏
        if (this.keys.has('Escape')) {
            this.game.reset();
        }
    }

    // 设置按钮监听器
    setupButtonListeners() {
        // 这些按钮将在游戏初始化时由主类提供
        // 这里只定义方法，实际绑定在initButtons中完成
    }

    // 初始化按钮（由主游戏类调用）
    initButtons(startBtn, pauseBtn, resetBtn, slowBtn, normalBtn, fastBtn) {
        this.startBtn = startBtn;
        this.pauseBtn = pauseBtn;
        this.resetBtn = resetBtn;
        this.slowBtn = slowBtn;
        this.normalBtn = normalBtn;
        this.fastBtn = fastBtn;

        this.bindButtonListeners();
    }

    // 绑定按钮事件
    bindButtonListeners() {
        if (this.startBtn) {
            this.startBtn.addEventListener('click', () => this.game.start());
        }

        if (this.pauseBtn) {
            this.pauseBtn.addEventListener('click', () => {
                if (this.game.state === GameConstants.GAME_STATES.PLAYING) {
                    this.game.pause();
                } else if (this.game.state === GameConstants.GAME_STATES.PAUSED) {
                    this.game.resume();
                }
            });
        }

        if (this.resetBtn) {
            this.resetBtn.addEventListener('click', () => this.game.reset());
        }

        if (this.slowBtn) {
            this.slowBtn.addEventListener('click', () => this.game.setSpeed(GameConstants.SPEEDS.SLOW));
        }

        if (this.normalBtn) {
            this.normalBtn.addEventListener('click', () => this.game.setSpeed(GameConstants.SPEEDS.NORMAL));
        }

        if (this.fastBtn) {
            this.fastBtn.addEventListener('click', () => this.game.setSpeed(GameConstants.SPEEDS.FAST));
        }
    }

    // 设置触摸监听器
    setupTouchListeners() {
        const canvas = this.game.canvas;

        canvas.addEventListener('touchstart', this.handleTouchStart.bind(this), { passive: false });
        canvas.addEventListener('touchmove', this.handleTouchMove.bind(this), { passive: false });
        canvas.addEventListener('touchend', this.handleTouchEnd.bind(this), { passive: false });

        // 防止滚动
        canvas.style.touchAction = 'none';
    }

    // 处理触摸开始
    handleTouchStart(event) {
        event.preventDefault();
        if (event.touches.length === 1) {
            this.touchStartX = event.touches[0].clientX;
            this.touchStartY = event.touches[0].clientY;
        }
    }

    // 处理触摸移动
    handleTouchMove(event) {
        event.preventDefault();
    }

    // 处理触摸结束
    handleTouchEnd(event) {
        event.preventDefault();
        if (event.changedTouches.length === 1) {
            const touchEndX = event.changedTouches[0].clientX;
            const touchEndY = event.changedTouches[0].clientY;

            const dx = touchEndX - this.touchStartX;
            const dy = touchEndY - this.touchStartY;

            // 检查是否达到最小滑动距离
            if (Math.abs(dx) > this.minSwipeDistance || Math.abs(dy) > this.minSwipeDistance) {
                this.handleSwipe(dx, dy);
            }
        }
    }

    // 处理滑动
    handleSwipe(dx, dy) {
        const { DIRECTIONS } = GameConstants;

        // 确定主要滑动方向
        if (Math.abs(dx) > Math.abs(dy)) {
            // 水平滑动
            if (dx > 0) {
                this.game.changeDirection(DIRECTIONS.RIGHT);
            } else {
                this.game.changeDirection(DIRECTIONS.LEFT);
            }
        } else {
            // 垂直滑动
            if (dy > 0) {
                this.game.changeDirection(DIRECTIONS.DOWN);
            } else {
                this.game.changeDirection(DIRECTIONS.UP);
            }
        }
    }

    // 更新按钮状态
    updateButtonStates() {
        const { GAME_STATES } = GameConstants;
        const gameState = this.game.state;

        if (this.startBtn) {
            this.startBtn.disabled = gameState !== GAME_STATES.NOT_STARTED;
        }

        if (this.pauseBtn) {
            this.pauseBtn.disabled = gameState !== GAME_STATES.PLAYING && gameState !== GAME_STATES.PAUSED;

            // 更新按钮文本
            if (gameState === GAME_STATES.PLAYING) {
                this.pauseBtn.innerHTML = '<i class="fas fa-pause"></i> Pause';
            } else if (gameState === GAME_STATES.PAUSED) {
                this.pauseBtn.innerHTML = '<i class="fas fa-play"></i> Resume';
            }
        }

        if (this.resetBtn) {
            this.resetBtn.disabled = gameState === GAME_STATES.NOT_STARTED;
        }

        // 更新速度按钮状态
        this.updateSpeedButtons();
    }

    // 更新速度按钮状态
    updateSpeedButtons() {
        const currentSpeed = this.game.speed;
        const { SPEEDS } = GameConstants;

        [this.slowBtn, this.normalBtn, this.fastBtn].forEach(btn => {
            if (btn) btn.classList.remove('active');
        });

        if (currentSpeed === SPEEDS.SLOW && this.slowBtn) {
            this.slowBtn.classList.add('active');
        } else if (currentSpeed === SPEEDS.NORMAL && this.normalBtn) {
            this.normalBtn.classList.add('active');
        } else if (currentSpeed === SPEEDS.FAST && this.fastBtn) {
            this.fastBtn.classList.add('active');
        }
    }

    // 清理事件监听器
    cleanup() {
        document.removeEventListener('keydown', this.handleKeyDown);
        document.removeEventListener('keyup', this.handleKeyUp);

        // 清理按钮监听器
        this.removeButtonListeners();

        // 清理触摸监听器
        if (GameConstants.CONFIG.ENABLE_TOUCH_CONTROLS) {
            const canvas = this.game.canvas;
            canvas.removeEventListener('touchstart', this.handleTouchStart);
            canvas.removeEventListener('touchmove', this.handleTouchMove);
            canvas.removeEventListener('touchend', this.handleTouchEnd);
        }
    }

    // 移除按钮监听器
    removeButtonListeners() {
        // 这里可以添加具体的按钮监听器移除逻辑
        // 由于我们使用了匿名函数，需要保存引用
    }

    // 启用/禁用输入
    setEnabled(enabled) {
        if (enabled) {
            this.setupEventListeners();
        } else {
            this.cleanup();
        }
    }

    // 获取当前按下的键（用于调试）
    getPressedKeys() {
        return Array.from(this.keys);
    }
}

export default InputHandler;