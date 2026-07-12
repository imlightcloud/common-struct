import { LuLayoutGrid } from "react-icons/lu";
import { RiHome2Fill, RiSettingsFill } from "react-icons/ri";

const config = {
    fixedPagesNumber: 3, //Max: 4, otherwise the layout would crash.
    fixedPages: [{
        pid: "home",
        icon: <RiHome2Fill />,
        title: "主页"
    },
    {
        pid: "settings",
        icon: <RiSettingsFill className="rotate-90" />,
        title: "设置"
    },
    {
        pid: "more",
        icon: <LuLayoutGrid />,
        title: "更多"
    }],
    pageNotFoundToast: "找不到目标页面，这应该是程序内部问题",
    externalPageDeniedToast: "页面存在，但安全设置中关闭了允许外部页面",
};
export default config;