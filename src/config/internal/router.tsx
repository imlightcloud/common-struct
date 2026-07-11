import { LuLayoutGrid } from "react-icons/lu";
import { RiHome2Fill, RiSettingsFill } from "react-icons/ri";

const config = {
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