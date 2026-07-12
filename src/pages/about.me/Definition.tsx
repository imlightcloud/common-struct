import Card from "@/component/Card";
import { changePage } from "../lib";
import list from "../more/Side";

const page = {
    title: "关于我",
    panel: {
        mode: "list",
        width: "w-30",
        content: list
    },
    body: <>
            <Card className="flex flex-col gap-1 text-sm">
                <h1 className="text-2xl mb-2">这个人好害羞 (/ω＼)</h1>
                <p>看起来他什么都不愿意介绍呢~</p>
                <p>要不要看看别的丫？<span className="text-primary cursor-pointer" onClick={ () => {
                    changePage("more", false, false);
                } }>走~</span></p>
            </Card>
            <Card className="flex flex-col gap-1 text-sm">
                <h1 className="text-2xl mb-2">快去快去 (ฅ´ω`ฅ)</h1>
                <p>明明不愿意介绍的啦</p>
                <p><span className="text-primary cursor-pointer" onClick={ () => {
                    changePage("about.hidden", true, true);
                } }>走嘛走嘛~</span></p>
            </Card>
        </>
}
export default page;