import Card from "@/component/Card";

export default function Body(){
    return (
        <>
            <Card className="flex flex-col gap-2 text-sm">
                <h1 className="text-2xl">设置</h1>
                <p>在这里有一些您可以修改的选项~</p>
            </Card>
            <button className="w-full btn btn-primary -my-2">
                保存全部 { /* 这个功能除了全部保存，还需要reload窗口 */ }
            </button>
            <Card className="flex flex-col gap-2 text-sm">
                <h1 className="text-2xl">基础设置</h1>
                <p>应用程序的基础设置项集合</p>
                <label className="input w-full h-8 outline-0">
                    <span className="label">应用名称</span>
                    <input type="text" placeholder="自定义应用名称" value="示例程序" /> { /* placehoder是description，value是value */ }
                </label>
                <label className="input w-full h-8 outline-0">
                    <span className="label">自定义页脚</span>
                    <input type="text" placeholder="自定义页脚信息，在屏幕右下角展示（次于版权信息）" value="Happy Everyday" /> { /* placehoder是description，value是value */ }
                </label>
                <div className="flex items-center gap-2">
                    
                    <label className="text-base-content">关闭时询问：</label>
                    <div className="tooltip tooltip-right" data-tip="在点击关闭按钮的时候，询问是否关闭程序">
                        <label className="toggle text-base-content">
                            <input type="checkbox" checked={ false }/>
                                <svg
                                    aria-label="disabled"
                                    xmlns="http://www.w3.org/2000/svg"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="4"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <path d="M18 6 6 18" />
                                    <path d="m6 6 12 12" />
                                </svg>
                                <svg aria-label="enabled" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                                    <g
                                    strokeLinejoin="round"
                                    strokeLinecap="round"
                                    strokeWidth="4"
                                    fill="none"
                                    stroke="currentColor"
                                    >
                                    <path d="M20 6 9 17l-5-5"></path>
                                    </g>
                                </svg>
                        </label>
                    </div>
                    
                </div>
            </Card>
        </>
    );
}