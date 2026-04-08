import { GameConstants } from '../utils/constants.js';
import { positionsEqual, isPositionInArray } from '../utils/helpers.js';

export class Snake {
    constructor(initialPosition = GameConstants.INITIAL_SNAKE) {
        this.segments = [...initialPosition];
        this.direction = GameConstants.DIRECTIONS.RIGHT;
        this.nextDirection = GameConstants.DIRECTIONS.RIGHT;
        this.growthPending = 0;
    }

    // 获取头部位置
    get head() {
        return this.segments[0];
    }

    // 获取身体（不包括头部）
    get body() {
        return this.segments.slice(1);
    }

    // 获取长度
    get length() {
        return this.segments.length;
    }

    // 设置方向（防止直接反向移动）
    setDirection(newDirection) {
        const { DIRECTIONS } = GameConstants;

        // 检查是否为有效方向且不是直接反向
        const oppositeDirections = {
            [DIRECTIONS.UP]: DIRECTIONS.DOWN,
            [DIRECTIONS.DOWN]: DIRECTIONS.UP,
            [DIRECTIONS.LEFT]: DIRECTIONS.RIGHT,
            [DIRECTIONS.RIGHT]: DIRECTIONS.LEFT
        };

        if (newDirection &&
            Object.values(DIRECTIONS).includes(newDirection) &&
            newDirection !== oppositeDirections[this.direction]) {
            this.nextDirection = newDirection;
        }
    }

    // 更新蛇的位置
    update() {
        // 应用方向改变
        this.direction = this.nextDirection;

        // 创建新的头部
        const newHead = { ...this.head };

        // 根据方向移动头部
        switch (this.direction) {
            case GameConstants.DIRECTIONS.UP:
                newHead.y--;
                break;
            case GameConstants.DIRECTIONS.DOWN:
                newHead.y++;
                break;
            case GameConstants.DIRECTIONS.LEFT:
                newHead.x--;
                break;
            case GameConstants.DIRECTIONS.RIGHT:
                newHead.x++;
                break;
        }

        // 在数组开头添加新头部
        this.segments.unshift(newHead);

        // 如果有待增长，不移除尾部
        if (this.growthPending > 0) {
            this.growthPending--;
        } else {
            // 否则移除尾部
            this.segments.pop();
        }
    }

    // 增加长度（下次更新时生效）
    grow(amount = 1) {
        this.growthPending += amount;
    }

    // 检查是否与自身碰撞
    checkSelfCollision() {
        const head = this.head;
        return this.body.some(segment => positionsEqual(segment, head));
    }

    // 检查是否与位置碰撞
    checkCollisionWith(position) {
        return isPositionInArray(position, this.segments);
    }

    // 检查是否与食物碰撞
    checkFoodCollision(foodPosition) {
        return positionsEqual(this.head, foodPosition);
    }

    // 检查是否在边界内
    checkWallCollision(gridWidth, gridHeight) {
        const head = this.head;
        return head.x < 0 ||
               head.x >= gridWidth ||
               head.y < 0 ||
               head.y >= gridHeight;
    }

    // 重置蛇状态
    reset(initialPosition = GameConstants.INITIAL_SNAKE) {
        this.segments = [...initialPosition];
        this.direction = GameConstants.DIRECTIONS.RIGHT;
        this.nextDirection = GameConstants.DIRECTIONS.RIGHT;
        this.growthPending = 0;
    }

    // 获取所有段的位置
    getAllPositions() {
        return [...this.segments];
    }

    // 检查蛇是否包含某个位置
    contains(position) {
        return this.checkCollisionWith(position);
    }

    // 获取蛇的长度（包括待增长）
    getTotalLength() {
        return this.length + this.growthPending;
    }

    // 导出蛇状态（用于保存/恢复）
    exportState() {
        return {
            segments: [...this.segments],
            direction: this.direction,
            nextDirection: this.nextDirection,
            growthPending: this.growthPending
        };
    }

    // 导入蛇状态
    importState(state) {
        this.segments = [...state.segments];
        this.direction = state.direction;
        this.nextDirection = state.nextDirection;
        this.growthPending = state.growthPending;
    }
}

export default Snake;