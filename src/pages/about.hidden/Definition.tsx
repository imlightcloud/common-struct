import Card from "@/component/Card";
import { changePage } from "../lib";

const page = {
    title: "你找到秘密啦~",
    panel: {
        mode: "hide",
        width: "w-0"
    },
    body: <>
            <Card className="flex flex-col gap-1 text-sm">
                <h1 className="text-2xl mb-2">被你发现啦 (/ω＼)</h1>
                <p>噢...似乎是我叫你来的呢~</p>
                <p>要我请你回去嘛~ <span className="text-primary cursor-pointer" onClick={ () => {
                    changePage("more", true, true);
                } }>走~</span></p>
            </Card>
        </>
}
export default page;