/**
界面上有三个输入框，分别对应 X,Y,Z 的值，请实现 {@link Q1.onGenerateBtnClick} 函数，生成一个 10 × 10 的可控随机矩阵，并显示到界面上，矩阵要求如下：
1. {@link COLORS} 中预定义了 5 种颜色
2. 每个点可选 5 种颜色中的 1 种
3. 按照从左到右，从上到下的顺序，依次为每个点生成颜色，(0, 0)为左上⻆点，(9, 9)为右下⻆点，(0, 9)为右上⻆点
4. 点(0, 0)随机在 5 种颜色中选取
5. 其他各点的颜色计算规则如下，设目标点坐标为(m, n）：
    a. (m, n - 1)所属颜色的概率为基准概率加 X%
    b. (m - 1, n)所属颜色的概率为基准概率加 Y%
    c. 如果(m, n - 1)和(m - 1, n)同色，则该颜色的概率为基准概率加 Z%
    d. 其他颜色平分剩下的概率
*/

const { ccclass, property } = cc._decorator;

interface WeightedItem<T> {
    item: T;
    weight: number;
}

const COLORS = [
    cc.Color.RED,
    cc.Color.GREEN,
    cc.Color.BLUE,
    cc.Color.YELLOW,
    cc.Color.ORANGE,
];

const COLOR_WIGHTS: WeightedItem<number>[] = [
    { item: 0, weight: 25 },
    { item: 1, weight: 25 },
    { item: 2, weight: 25 },
    { item: 3, weight: 25 },
    { item: 4, weight: 25 },
]


// 每个格子的大小
const GRID_ITEM_SIZE = 60;
const TOTAL_WEIGHT = 100
const MATRIX_DIMENSIONS = 10

@ccclass
export default class Q1 extends cc.Component {

    @property(cc.EditBox)
    private xEditBox: cc.EditBox = null;

    @property(cc.EditBox)
    private yEditBox: cc.EditBox = null;

    @property(cc.EditBox)
    private zEditBox: cc.EditBox = null;

    @property(cc.Node)
    private gridRootNode: cc.Node = null;

    @property(cc.Prefab)
    private gridItemPrefab: cc.Prefab = null;

    protected onLoad(): void {
        this.initEditorHooks()
    }


    public onGenerateBtnClick() {
        // TODO: 请在此处开始作答
        if (!this.isValidPercent(this.xValue) || !this.isValidPercent(this.yValue) || !this.isValidPercent(this.zValue)) {
            this.cleanEditboxes();
            return
        }
        if (this.xValue + this.yValue >= TOTAL_WEIGHT) {
            this.cleanEditboxes();
            return
        }

        this.generateColorMatrix();
        this.spawnGrids()
    }


    private generateColorMatrix() {
        this.initColorMatrix();
        for (let i = 0; i < MATRIX_DIMENSIONS; i++)
            for (let j = 0; j < MATRIX_DIMENSIONS; j++) {
                this.calculateSingleGridColor(i, j)
            }
    }

    private calculateSingleGridColor(m: number, n: number) {
        this.resetWeightItem();

        if (!(m == n && m == 0)) {
            let colorX = n > 0 ? this.colorMatrix[m][n - 1] : NaN
            let colorY = m > 0 ? (this.colorMatrix[m - 1][n]) : NaN

            let reducedWeight: number = 0
            if (!isNaN(colorX) && !isNaN(colorY)) {
                if (colorX == colorY) {
                    COLOR_WIGHTS[colorX].weight += this.zValue

                    reducedWeight = (TOTAL_WEIGHT - (TOTAL_WEIGHT / COLOR_WIGHTS.length + this.zValue)) / (COLOR_WIGHTS.length - 1)
                } else {
                    COLOR_WIGHTS[colorX].weight += this.xValue;
                    COLOR_WIGHTS[colorY].weight += this.yValue;

                    reducedWeight = (TOTAL_WEIGHT - (TOTAL_WEIGHT / COLOR_WIGHTS.length * 2 + this.xValue + this.yValue)) / (COLOR_WIGHTS.length - 2)
                }
            } else {
                let colorToAddWeight = isNaN(colorX) ? colorY : colorX;
                let addedWeight = colorToAddWeight == colorY ? this.yValue : this.xValue

                COLOR_WIGHTS[colorToAddWeight].weight += addedWeight;

                reducedWeight = (TOTAL_WEIGHT - (TOTAL_WEIGHT / COLOR_WIGHTS.length + addedWeight)) / (COLOR_WIGHTS.length - 1)
            }

            for (const weightedItem of COLOR_WIGHTS) {
                if (weightedItem.item != colorX && weightedItem.item != colorY) {
                    weightedItem.weight = reducedWeight
                }
            }
        }

        this.colorMatrix[m][n] = this.weightedRandomSelect()
    }

    private spawnGrids() {
        this.gridRootNode.removeAllChildren(true);
        console.log(this.colorMatrix.toString());

        for (let i = 0; i < MATRIX_DIMENSIONS; i++)
            for (let j = 0; j < MATRIX_DIMENSIONS; j++) {
                let item = cc.instantiate(this.gridItemPrefab)
                item.color = COLORS[this.colorMatrix[i][j]]
                item.parent = this.gridRootNode;
                item.setPosition(cc.v2(GRID_ITEM_SIZE * j + 0.5 * GRID_ITEM_SIZE, -GRID_ITEM_SIZE * i - 0.5 * GRID_ITEM_SIZE))
            }
    }


    private colorMatrix: Array<Array<number>> = []


    private xValue: number = 0;
    private yValue: number = 0;
    private zValue: number = 0;


    public initEditorHooks() {

    }

    public initColorMatrix() {
        this.colorMatrix = [];
        for (let i = 0; i < MATRIX_DIMENSIONS; i++) {
            this.colorMatrix[i] = []
        }
    }


    public cleanEditboxes() {
        this.xEditBox.string = '0';
        this.yEditBox.string = '0';
        this.zEditBox.string = '0';

        this.xValue = this.yValue = this.zValue = null
    }


    public onEditboxXEditEnd(e: cc.EditBox) {
        this.xValue = Number(e.string)
    }
    public onEditboxYEditEnd(e: cc.EditBox) {
        this.yValue = Number(e.string)
    }
    public onEditboxZEditEnd(e: cc.EditBox) {
        this.zValue = Number(e.string)
    }


    public isValidPercent(n: number) {
        return !isNaN(n) && n >= 0 && n <= 100
    }



    public weightedRandomSelect(): number {
        const totalWeight = COLOR_WIGHTS.reduce((sum, item) => sum + item.weight, 0);
        if (totalWeight <= 0) {
            return COLOR_WIGHTS[0].item;
        }

        const randomValue = Math.random() * totalWeight;

        let cumulativeWeight = 0;
        for (const weightedItem of COLOR_WIGHTS) {
            cumulativeWeight += weightedItem.weight;
            if (randomValue <= cumulativeWeight) {
                return weightedItem.item;
            }
        }

        return COLOR_WIGHTS[COLOR_WIGHTS.length - 1].item;
    }

    public resetWeightItem() {
        for (const weightedItem of COLOR_WIGHTS) {
            weightedItem.weight = TOTAL_WEIGHT / COLOR_WIGHTS.length;
        }
    }

}
