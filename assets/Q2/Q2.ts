/**
按照要求在 {@link Q2.onStartBtnClick} 中编写一段异步任务处理逻辑，具体执行步骤如下：
1. 调用 {@link Q2.loadConfig} 加载配置文件，获取资源列表
2. 根据资源列表调用 {@link Q2.loadFile} 加载资源文件
3. 资源列表中的所有文件加载完毕后，调用 {@link Q2.initSystem} 进行系统初始化
4. 系统初始化完成后，打印日志

- 附加要求
1. 加载文件时，需要做并发控制，最多并发 3 个文件
2. 加载文件时，需要添加超时控制，超时时间为 5 秒
3. 加载文件失败时，需要对单文件做 backoff retry 处理，重试次数为 3 次
4. 对错误进行捕获并打印输出
*/

enum TaskStatus {
    Idle, Processing, Done, Failed
}
enum SystemLoadingStatus {
    Idle, Processing, Done, Failed, GottenFileConfig
}

interface Task {
    file: string,
    timesRetryed: number,
    status: TaskStatus,
    isOutofDate: boolean
}


const { ccclass, property } = cc._decorator;
const MAX_PROCESSING_TASK = 3
const MAX_RETRY_TIMES = 3
const MAX_LOADING_TIME = 5000

@ccclass
export default class Q2 extends cc.Component {

    taskList: Array<Task> = [];
    totalFileNumber: number = 0;
    currentDoneFileNumber: number = 0;
    systemStatus: SystemLoadingStatus = SystemLoadingStatus.Idle
    fileList: Array<string> = []
    taskProcessing: Array<Task> = []

    onFileLoadEnd(t: Task) {
        if (t.isOutofDate) {
            return
        }
        t.status = TaskStatus.Done
        this.currentDoneFileNumber++;
        for (let i = 0; i < this.taskProcessing.length; i++) {
            if (this.taskProcessing[i].file == t.file) {
                this.taskProcessing.splice(i, 1);
                break
            }
        }
    }
    onFileLoadFailed(t: Task) {
        if (t.isOutofDate) {
            return
        }
        t.status = TaskStatus.Idle
        for (let i = 0; i < this.taskProcessing.length; i++) {
            if (this.taskProcessing[i].file == t.file) {
                this.taskProcessing.splice(i, 1);
                break
            }
        }

        t.timesRetryed++;
        if (t.timesRetryed > MAX_RETRY_TIMES) {
            this.onSystemLoadingFailed()
            return
        }
        console.error(`load file ${t.file} failed. retry: ${t.timesRetryed}`)
        this.taskList.push(t)
    }


    protected update(dt: number): void {
        if (this.systemStatus != SystemLoadingStatus.Processing) {
            return;
        }
        if (this.taskProcessing.length >= MAX_PROCESSING_TASK) {
            return
        }
        let taskAvaliable = MAX_PROCESSING_TASK - this.taskProcessing.length;
        for (let i = 0; i < taskAvaliable; i++) {
            let t = this.taskList.shift();
            if (t) {
                t.status = TaskStatus.Processing;
                this.taskProcessing.push(t)
                this.loadFile(t.file).then(
                    (res) => {
                        this.onFileLoadEnd(t)
                    },
                    (err) => {
                        this.onFileLoadFailed(t)
                    })

                setTimeout(() => {
                    if (t.status == TaskStatus.Processing) {
                        console.error(`load file ${t.file} timeout.`)
                        this.onFileLoadFailed(t)
                    }
                }, MAX_LOADING_TIME)
            }
        }

        if (this.isAbleToLoadSystem()) {
            this.onFileAllLoaded()
        }
    }

    addNewTask(file: string) {
        this.taskList.push({
            file: file,
            timesRetryed: 0,
            status: TaskStatus.Idle,
            isOutofDate: false
        })
    }

    isAbleToLoadSystem() {
        return this.totalFileNumber == this.currentDoneFileNumber
    }

    public onFileAllLoaded() {
        this.systemStatus = SystemLoadingStatus.Done
        this.initSystem();

    }

    public onSystemLoadingFailed() {
        if (this.systemStatus != SystemLoadingStatus.Processing) {
            return
        }
        this.systemStatus = SystemLoadingStatus.Idle;
        for (let i of this.taskProcessing) {
            i.isOutofDate = true;
        }
        this.taskList = [];
        this.taskProcessing = [];

        console.error('system load failed!')
    }

    public async onStartBtnClick() {
        // TODO: 请在此处开始作答
        if (this.systemStatus != SystemLoadingStatus.Idle) {
            return
        }

        while (this.systemStatus != SystemLoadingStatus.GottenFileConfig) {
            try {
                this.fileList = await this.loadConfig()
                this.totalFileNumber = this.fileList.length;
                this.currentDoneFileNumber = 0;
                this.systemStatus = SystemLoadingStatus.GottenFileConfig
            } catch (err) {

            }
        }

        for (let i of this.fileList) {
            this.addNewTask(i)
        }
        console.log('load config end');

        this.systemStatus = SystemLoadingStatus.Processing

    }

    // #region 以下是辅助测试题而写的一些 mock 函数，请勿修改

    /**
     * 加载配置文件
     * @returns 文件列表
     */
    public async loadConfig(): Promise<string[]> {
        return new Promise((resolve, reject) => {
            console.log('load config start');
            setTimeout(() => {
                if (Math.random() > 0.01) {
                    console.log('load config success');
                    const files: string[] = [];
                    for (let i = 0; i < 100; i++) {
                        files.push(`file-${i}`);
                    }
                    resolve(files);
                } else {
                    console.log('load config failed');
                    reject();
                }
            }, 1000);
        });
    }

    /**
     * 加载文件
     * @param file 
     * @returns 
     */
    public async loadFile(file: string): Promise<void> {
        return new Promise((resolve, reject) => {
            console.log(`load file start: ${file}`);
            setTimeout(() => {
                if (Math.random() > 0.01) {
                    console.log(`load file success: ${file}`);
                    resolve();
                } else {
                    console.log(`load file failed: ${file}`);
                    reject();
                }
            }, Math.floor(Math.random() * 2000) + 1000);
        });
    }

    /**
     * 初始化系统
     * @returns 
     */
    public async initSystem(): Promise<void> {
        return new Promise((resolve, reject) => {
            console.log('init system start');
            setTimeout(() => {
                console.log('init system success');
                resolve();
            }, 1000);
        });
    }

    // #endregion
}
