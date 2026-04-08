// 工具函数库
import { GameConstants } from './constants.js';

// 绘制圆角矩形
export function drawRoundedRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
    ctx.fill();
}

// 绘制网格
export function drawGrid(ctx, canvasWidth, canvasHeight, gridSize) {
    ctx.strokeStyle = GameConstants.COLORS.GRID_LINES;
    ctx.lineWidth = 1;

    // 垂直线
    for (let x = 0; x <= canvasWidth; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvasHeight);
        ctx.stroke();
    }

    // 水平线
    for (let y = 0; y <= canvasHeight; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvasWidth, y);
        ctx.stroke();
    }
}

// 获取蛇身颜色（根据位置渐变）
export function getSnakeColor(index, totalLength) {
    const { COLORS } = GameConstants;

    if (index === 0) {
        return COLORS.SNAKE_HEAD;
    } else {
        // 计算渐变强度
        const intensity = 200 - Math.min(150, index * 10);
        return `rgb(0, ${intensity}, 100)`;
    }
}

// 生成随机整数（包括最小值，不包括最大值）
export function getRandomInt(min, max) {
    return Math.floor(Math.random() * (max - min)) + min;
}

// 检查两个位置是否相同
export function positionsEqual(pos1, pos2) {
    return pos1.x === pos2.x && pos1.y === pos2.y;
}

// 检查位置是否在数组中
export function isPositionInArray(position, array) {
    return array.some(pos => positionsEqual(pos, position));
}

// 格式化分数显示
export function formatScore(score) {
    return score.toString().padStart(5, '0');
}

// 保存到本地存储
export function saveToLocalStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
    } catch (error) {
        console.error('保存到本地存储失败:', error);
        return false;
    }
}

// 从本地存储读取
export function loadFromLocalStorage(key, defaultValue = null) {
    try {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
        console.error('从本地存储读取失败:', error);
        return defaultValue;
    }
}

// 防抖函数
export function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// 节流函数
export function throttle(func, limit) {
    let inThrottle;
    return function executedFunction(...args) {
        if (!inThrottle) {
            func(...args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// 计算两点间距离
export function distanceBetween(pos1, pos2) {
    const dx = pos1.x - pos2.x;
    const dy = pos1.y - pos2.y;
    return Math.sqrt(dx * dx + dy * dy);
}

// 检查是否在画布边界内
export function isWithinBounds(position, gridWidth, gridHeight) {
    return position.x >= 0 &&
           position.x < gridWidth &&
           position.y >= 0 &&
           position.y < gridHeight;
}

// 导出默认工具集
export default {
    drawRoundedRect,
    drawGrid,
    getSnakeColor,
    getRandomInt,
    positionsEqual,
    isPositionInArray,
    formatScore,
    saveToLocalStorage,
    loadFromLocalStorage,
    debounce,
    throttle,
    distanceBetween,
    isWithinBounds
};