import Body from "./Body";
import Side from "./Side";

const page = {
    title: "设置",
    panel: {
        mode: "custom",
        width: "w-38",
        content: <Side />,
        panelScale: false
    },
    body: <Body></Body>
}
export default page;