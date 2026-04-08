import { GameConstants } from '../utils/constants.js';
import { getRandomInt, isPositionInArray } from '../utils/helpers.js';

export class Food {
    constructor(gridWidth, gridHeight) {
        this.gridWidth = gridWidth;
        this.gridHeight = gridHeight;
        this.position = { x: 0, y: 0 };
        this.isSpecial = false;
        this.generate();
    }

    // 生成新食物位置
    generate(snakePositions = []) {
        let newPosition;
        let attempts = 0;
        const maxAttempts = this.gridWidth * this.gridHeight * 2;

        do {
            newPosition = {
                x: getRandomInt(0, this.gridWidth),
                y: getRandomInt(0, this.gridHeight)
            };
            attempts++;

            // 防止无限循环
            if (attempts >= maxAttempts) {
                console.warn('达到最大尝试次数，可能无法找到有效位置');
                // 返回一个默认位置
                newPosition = { x: Math.floor(this.gridWidth / 2), y: Math.floor(this.gridHeight / 2) };
                break;
            }
        } while (isPositionInArray(newPosition, snakePositions));

        this.position = newPosition;
        this.isSpecial = Math.random() < 0.1; // 10%几率生成特殊食物

        return this.position;
    }

    // 获取食物位置
    getPosition() {
        return { ...this.position };
    }

    // 检查位置是否与食物相同
    isAtPosition(position) {
        return position.x === this.position.x && position.y === this.position.y;
    }

    // 获取食物颜色（普通或特殊）
    getColor() {
        const { COLORS } = GameConstants;
        return this.isSpecial ? '#ffd700' : COLORS.FOOD; // 特殊食物为金色
    }

    // 获取食物得分
    getScoreValue() {
        return this.isSpecial ? 50 : GameConstants.SCORE_INCREMENT;
    }

    // 获取食物半径（用于绘制）
    getRadius() {
        return this.isSpecial ? 12 : 8;
    }

    // 重置食物
    reset() {
        this.isSpecial = false;
        this.generate();
    }

    // 设置网格尺寸（如果游戏尺寸变化）
    setGridSize(width, height) {
        this.gridWidth = width;
        this.gridHeight = height;
    }

    // 导出食物状态
    exportState() {
        return {
            position: { ...this.position },
            isSpecial: this.isSpecial,
            gridWidth: this.gridWidth,
            gridHeight: this.gridHeight
        };
    }

    // 导入食物状态
    importState(state) {
        this.position = { ...state.position };
        this.isSpecial = state.isSpecial;
        this.gridWidth = state.gridWidth;
        this.gridHeight = state.gridHeight;
    }

    // 检查食物是否有效（在网格内且不在蛇身上）
    isValid(snakePositions = []) {
        // 检查是否在网格内
        if (this.position.x < 0 || this.position.x >= this.gridWidth ||
            this.position.y < 0 || this.position.y >= this.gridHeight) {
            return false;
        }

        // 检查是否在蛇身上
        if (isPositionInArray(this.position, snakePositions)) {
            return false;
        }

        return true;
    }

    // 手动设置食物位置（用于测试）
    setPosition(x, y, isSpecial = false) {
        this.position = { x, y };
        this.isSpecial = isSpecial;
    }
}

export default Food;