import Card from "@/component/Card";
import { changePage } from "../lib";

export default function Body(){
    return (
        <>
            <Card className="flex flex-col gap-2 text-sm">
                <h1 className="text-2xl">您好！</h1>
                <p>欢迎使用本框架！这是示例主页</p>
                <button className="w-full btn btn-primary" onClick={() => {
                    changePage("test.external", true, true);
                }}>
                    点我加载一个外部页面
                </button>
                <button className="w-full btn btn-warning" onClick={() => {
                    changePage("test.external.reallyLong", true, true);
                }}>
                    点我加载一个超超超长外部页面
                </button>
            </Card>
            <Card className="flex flex-col gap-2 text-sm">
                <p>如您所见，这里的页面内容主要通过Card组件展示</p>
                <p>尽可能不要使用父元素包裹内容，否则会失去动画的庇护</p>
                
            </Card>
            <div className="mockup-code">
                <pre data-prefix="$"><code>tell you --message "当然！您也可以不使用Card组件！"</code></pre>
            </div>
            <Card className="flex flex-col gap-2 text-sm">
                <div className="badge badge-primary">这里支持徽章！(≧▽≦)</div>
                <div className="badge badge-neutral">各种各样的徽章都有哦！(｡♡‿♡｡)</div>
                <div className="badge badge-secondary">还有我！(ﾉ◕ヮ◕)ﾉ</div>
            </Card>
            <Card className="flex flex-col gap-2 text-sm">
                <div className="badge badge-success">成功捕捉到开心能量！٩(◕‿◕｡)۶</div>
                <div className="badge badge-warning">警告！可爱泛滥！(╯°□°）╯︵ ┻━┻</div>
                <div className="badge badge-error">错误：心脏被偷走了！(´；ω；｀)💔</div>
            </Card>
            <Card className="flex flex-col gap-2 text-sm">
                <div className="badge badge-neutral">中立？不不不，我站你这里啦！(=´∀｀)人(´∀｀=)</div>
                <div className="badge badge-info">情报：你今天超可爱！(♡˙︶˙♡)</div>
                <div className="badge badge-accent">我是Accent～闪着光来啦！(ﾉ◕ヮ◕)ﾉ*:･ﾟ✧</div>
            </Card>
            <div className="h-6">

            </div>
                            
        </>
    );
}