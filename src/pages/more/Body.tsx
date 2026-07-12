import Card from "@/component/Card";

export default function Body(){
    return (
        <>
            <Card className="flex flex-col gap-2 text-sm">
                <h1 className="text-2xl">项目说明</h1>
                <p>本项目使用Tauri编写，使用React作为前端框架。页面样式使用TailwindCSS+DaisyUI的组合。</p>
                <p>本项目希望提供一个灵活的，灵动的桌面UI框架</p>
            </Card>
            <Card className="flex flex-col gap-2 text-sm">
                <p>如您所见，这里的页面没有太多的东西。</p>
                <p>去看看其他页面吧</p>
                
            </Card>
            <div className="mockup-code">
                <pre data-prefix="$"><code>whisper-to you --message "Love you!"</code></pre>
            </div>   
        </>
    );
}