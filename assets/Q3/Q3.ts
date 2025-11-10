/*
请仔细观察根目录中提供的知名消除游戏 Candy Crush 录屏中，选关界面对话框 Play 按钮的动画效果，请复刻这一效果，使用代码实现或者 Animation 均可，动画包括：
- 按钮出现
- 按钮按下
- 按钮弹起
*/

const { ccclass, property } = cc._decorator;



const SCALE_RATE = 0.75
const SCALE_DELTA_RATE = 0.02
const SCALE_DELTA_DURITION = 0.2
const SCALE_DURITION = 0.1
const SCALE_SHOW_DURITION = 0.3
const ROTATE_DURITION = 0.05
const ROTATE_ANGLE = 2

@ccclass
export default class Q3 extends cc.Component {
    @property(cc.Node)
    private playNode: cc.Node = null;

    private onShowBtnClick() {
        cc.Tween.stopAll()
        this.playNode.children[0].scale = 1
        // TODO: 请在此处开始作答
        this.playNode.scale = 0;

        cc.tween(this.playNode)
            .parallel(
                cc.tween(this.playNode)
                    .to(SCALE_SHOW_DURITION * 0.4, { scaleX: 0.4 })
                    .to(SCALE_SHOW_DURITION * 0.4, { scaleX: { value: 1, easing: 'backOut' } }),
                cc.tween(this.playNode)
                    .to(SCALE_SHOW_DURITION * 0.6, {
                        scaleY: 0.8,
                    })
                    .to(SCALE_SHOW_DURITION * 0.6, {
                        scaleY: { value: 1, easing: 'backOut' },
                    }),
                cc.tween(this.playNode)
                    .to(ROTATE_DURITION, { angle: { value: ROTATE_ANGLE, easing: 'backOut' } })
                    .to(ROTATE_DURITION, { angle: { value: -ROTATE_ANGLE, easing: 'backOut' } })
                    .to(ROTATE_DURITION, { angle: { value: 0, easing: 'backOut' } })
                    .to(ROTATE_DURITION, { angle: { value: ROTATE_ANGLE, easing: 'backOut' } })
                    .to(ROTATE_DURITION, { angle: { value: -ROTATE_ANGLE, easing: 'backOut' } })
                    .to(ROTATE_DURITION, { angle: { value: 0, easing: 'backOut' } })
                    .to(ROTATE_DURITION, { angle: { value: ROTATE_ANGLE, easing: 'backOut' } })
                    .to(ROTATE_DURITION, { angle: { value: -ROTATE_ANGLE, easing: 'backOut' } })
                    .to(ROTATE_DURITION, { angle: { value: 0, easing: 'backOut' } })

                    .call(() => {
                        this.repeatBreathStart()
                    })
            )

            .start()

    }



    private originalScale: number = 1.0;

    private scaleDown: cc.Tween = null;
    private scaleUp: cc.Tween = null;
    private repeatBreath: cc.Tween = null;

    onLoad() {
        this.originalScale = this.playNode.scale;

        this.repeatBreath = cc.tween(this.playNode.children[0])
            .to(SCALE_DELTA_DURITION, { scaleX: this.playNode.children[0].scaleX + SCALE_DELTA_RATE })
            .to(SCALE_DELTA_DURITION, { scaleY: this.playNode.children[0].scaleY + SCALE_DELTA_RATE * 2 })
            .to(SCALE_DELTA_DURITION, { scaleX: this.playNode.children[0].scaleX - SCALE_DELTA_RATE })
            .to(SCALE_DELTA_DURITION, { scaleY: this.playNode.children[0].scaleY - SCALE_DELTA_RATE * 2 })

        this.scaleDown = cc.tween(this.playNode)
            .to(SCALE_DURITION, { scale: { value: SCALE_RATE, easing: 'backOut' } })
            .to(ROTATE_DURITION, { scale: { value: SCALE_RATE + SCALE_DELTA_RATE, easing: 'backOut' } })
            .to(ROTATE_DURITION, { scale: { value: SCALE_RATE - SCALE_DELTA_RATE, easing: 'backOut' } })
            .to(ROTATE_DURITION, { scale: { value: SCALE_RATE, easing: 'backOut' } })
        this.scaleUp = cc.tween(this.playNode)
            .to(SCALE_DURITION, { scale: { value: this.originalScale, easing: 'backOut' } })
            .to(ROTATE_DURITION, { scale: { value: this.originalScale + SCALE_DELTA_RATE, easing: 'backOut' } })
            .to(ROTATE_DURITION, { scale: { value: this.originalScale - SCALE_DELTA_RATE, easing: 'backOut' } })
            .to(ROTATE_DURITION, { scale: { value: this.originalScale, easing: 'backOut' } })
        this.repeatBreathStart()

        this.playNode.children[0].on(cc.Node.EventType.MOUSE_ENTER, this.onMouseEnter, this);
        this.playNode.children[0].on(cc.Node.EventType.MOUSE_LEAVE, this.onMouseLeave, this);
    }

    repeatBreathStart() {

        cc.tween(this.playNode.children[0]).repeatForever(this.repeatBreath).start()
    }

    onDestroy() {
        this.playNode.children[0].off(cc.Node.EventType.MOUSE_ENTER, this.onMouseEnter, this);
        this.playNode.children[0].off(cc.Node.EventType.MOUSE_LEAVE, this.onMouseLeave, this);
    }

    private onMouseEnter(event: cc.Event.EventMouse) {
        this.playNode.children[0].color = cc.color(180, 180, 180)
        cc.Tween.stopAllByTarget(this.playNode)


        this.scaleDown.start()
    }

    /**
     * 当鼠标离开节点区域时调用
     */
    private onMouseLeave(event: cc.Event.EventMouse) {
        cc.Tween.stopAllByTarget(this.playNode)
        this.playNode.children[0].color = cc.color(255, 255, 255)

        this.scaleUp.start()
    }
}

