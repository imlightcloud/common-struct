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
};
export default config;