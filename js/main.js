import { SnakeGame } from './game/SnakeGame.js';
import { GameConstants } from './utils/constants.js';

// 游戏实例
let game = null;

// DOM元素
let scoreElement = null;
let highScoreElement = null;
let speedElement = null;
let startBtn = null;
let pauseBtn = null;
let resetBtn = null;
let slowBtn = null;
let normalBtn = null;
let fastBtn = null;

// 初始化应用
function initApp() {
    // 获取DOM元素
    const canvas = document.getElementById('game-canvas');
    scoreElement = document.getElementById('score');
    highScoreElement = document.getElementById('high-score');
    speedElement = document.getElementById('speed');
    startBtn = document.getElementById('start-btn');
    pauseBtn = document.getElementById('pause-btn');
    resetBtn = document.getElementById('reset-btn');
    slowBtn = document.getElementById('slow-btn');
    normalBtn = document.getElementById('normal-btn');
    fastBtn = document.getElementById('fast-btn');

    // 验证必需元素
    if (!canvas) {
        console.error('Canvas元素未找到！');
        return;
    }

    // 创建游戏实例
    game = new SnakeGame(canvas);

    // 设置DOM元素引用
    game.setDOMElements({
        scoreElement,
        highScoreElement,
        speedElement,
        startBtn,
        pauseBtn,
        resetBtn,
        slowBtn,
        normalBtn,
        fastBtn
    });

    // 设置窗口调整大小监听
    setupResizeListener(canvas);

    // 初始渲染
    game.render();

    // 添加性能监控（调试模式）
    if (GameConstants.CONFIG.debug) {
        setupPerformanceMonitoring();
    }

    console.log('贪吃蛇游戏初始化完成！');
}

// 设置窗口调整大小监听
function setupResizeListener(canvas) {
    let resizeTimeout;

    function handleResize() {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            // 保持画布比例，但适应容器
            const container = canvas.parentElement;
            if (container) {
                const containerWidth = container.clientWidth;
                const maxWidth = GameConstants.CANVAS_WIDTH;

                if (containerWidth < maxWidth) {
                    const scale = containerWidth / maxWidth;
                    const newWidth = Math.floor(GameConstants.CANVAS_WIDTH * scale);
                    const newHeight = Math.floor(GameConstants.CANVAS_HEIGHT * scale);

                    // 保持比例
                    canvas.style.width = `${newWidth}px`;
                    canvas.style.height = `${newHeight}px`;

                    // 如果需要，可以调整实际画布大小
                    // game.resize(newWidth, newHeight);
                } else {
                    canvas.style.width = '';
                    canvas.style.height = '';
                }
            }
        }, 250);
    }

    window.addEventListener('resize', handleResize);
    handleResize(); // 初始调用
}

// 设置性能监控
function setupPerformanceMonitoring() {
    const fpsElement = document.createElement('div');
    fpsElement.id = 'fps-counter';
    fpsElement.style.cssText = `
        position: fixed;
        top: 10px;
        right: 10px;
        background: rgba(0,0,0,0.7);
        color: #0f0;
        padding: 5px 10px;
        border-radius: 3px;
        font-family: monospace;
        font-size: 12px;
        z-index: 1000;
    `;
    document.body.appendChild(fpsElement);

    function updateFpsDisplay() {
        if (game) {
            const state = game.getState();
            fpsElement.textContent = `FPS: ${state.fps || 0}`;
        }
        requestAnimationFrame(updateFpsDisplay);
    }

    updateFpsDisplay();
}

// 导出游戏实例（用于调试）
window.getGameInstance = () => game;

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', initApp);

// 处理页面可见性变化（避免标签页切换时游戏继续运行）
document.addEventListener('visibilitychange', () => {
    if (game && document.hidden) {
        // 页面隐藏时暂停游戏
        if (game.getState().state === GameConstants.GAME_STATES.PLAYING) {
            game.pause();
        }
    }
});

// 导出初始化函数（如果需要从其他模块调用）
export { initApp, game };

// 默认导出
export default {
    initApp,
    getGameInstance: () => game
};