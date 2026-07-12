const page = {
    title: "测试页面",
    panel: {
        mode: "custom" as const,
        width: "w-56",
        content: (
            <div className="flex flex-col gap-3 h-40">
                <h2 className="text-lg font-bold text-base-content">自定义面板</h2>
                <p className="text-sm text-base-content/60">
                    这是一个 <code className="badge badge-sm">mode: "custom"</code> 的面板，
                    使用 spring 动画入场。
                </p>
                <div className="flex flex-wrap gap-2">
                    <span className="badge badge-primary">带弹簧</span>
                    <span className="badge badge-secondary">带缩放</span>
                </div>
            </div>
        ),
    },
    body: (
            <>
            <div className="bg-base-100 shadow-lg rounded-lg p-4 m-4">
                <h1 className="text-xl font-bold text-base-content mb-2">Custom Panel 测试</h1>
                <p className="text-base-content/70">
                    此页面演示了 SidePanel 的 <code>custom</code> 模式。
                    面板内容完全由页面自行定义，通过 spring 动画弹性入场。
                </p>
            </div>

            <div className="grid grid-cols-2 gap-4 mx-4">
                <div className="bg-base-100 shadow-md rounded-lg p-4">
                    <h3 className="font-semibold text-base-content">特点一</h3>
                    <p className="text-sm text-base-content/50 mt-1">弹性入场动画 (spring)</p>
                </div>
                <div className="bg-base-100 shadow-md rounded-lg p-4">
                    <h3 className="font-semibold text-base-content">特点二</h3>
                    <p className="text-sm text-base-content/50 mt-1">自定义面板宽度 (w-56)</p>
                </div>
                <div className="bg-base-100 shadow-md rounded-lg p-4">
                    <h3 className="font-semibold text-base-content">特点三</h3>
                    <p className="text-sm text-base-content/50 mt-1">自由布局 & 任意组件</p>
                </div>
                <div className="bg-base-100 shadow-md rounded-lg p-4">
                    <h3 className="font-semibold text-base-content">特点四</h3>
                    <p className="text-sm text-base-content/50 mt-1">Body 内容独立切换</p>
                </div>
            </div>
            </>
            
    ),
};

export default page;
