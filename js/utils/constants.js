// 游戏常量配置
export const GameConstants = {
    // 网格和画布设置
    GRID_SIZE: 20,
    CANVAS_WIDTH: 600,
    CANVAS_HEIGHT: 400,

    // 方向常量
    DIRECTIONS: {
        UP: 'up',
        DOWN: 'down',
        LEFT: 'left',
        RIGHT: 'right'
    },

    // 游戏状态
    GAME_STATES: {
        NOT_STARTED: 'not_started',
        PLAYING: 'playing',
        PAUSED: 'paused',
        GAME_OVER: 'game_over'
    },

    // 速度设置（毫秒）
    SPEEDS: {
        SLOW: 200,
        NORMAL: 150,
        FAST: 100
    },

    // 分数设置
    SCORE_INCREMENT: 10,

    // 颜色配置
    COLORS: {
        BACKGROUND: '#0d1117',
        GRID_LINES: 'rgba(255, 255, 255, 0.05)',
        SNAKE_HEAD: '#00ff88',
        SNAKE_BODY_START: 'rgb(0, 200, 100)',
        SNAKE_BODY_END: 'rgb(0, 50, 100)',
        FOOD: '#ff416c',
        TEXT_PRIMARY: '#ffffff',
        TEXT_SECONDARY: '#a0a0c0',
        OVERLAY: 'rgba(0, 0, 0, 0.7)',
        PAUSED_TEXT: '#0093e9',
        GAME_OVER_TEXT: '#ff416c'
    },

    // 初始蛇位置
    INITIAL_SNAKE: [
        {x: 5, y: 10},
        {x: 4, y: 10},
        {x: 3, y: 10}
    ],

    // 本地存储键
    STORAGE_KEYS: {
        HIGH_SCORE: 'snakeHighScore'
    },

    // 游戏配置
    CONFIG: {
        DEFAULT_SPEED: 'NORMAL',
        ENABLE_GRID: true,
        ENABLE_SHADOWS: true,
        ENABLE_TOUCH_CONTROLS: true
    }
};

// 导出默认配置
export default GameConstants;