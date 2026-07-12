import { LuLayoutGrid } from "react-icons/lu";

const list = {
    default: [
        {
            icon: <LuLayoutGrid />,
          	title: "更多",
            pid: "more"
        }
    ],
    custom: [
        {
            column: "关于",
            list: [
                {
                    icon: <></>,
                    title: "我",
                    pid: "about.me"
            	}
            ]
        }
    ]
}
export default list;