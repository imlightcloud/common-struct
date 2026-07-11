import { changePage } from "../lib";

const page = {
    title: "主页",
    panel: {
        mode: "custom",
        width: "w-56",
        content: <>Hello Panel</>
    },
    body: <>
        <div className="m-4 bg-base-100 shadow-lg rounded-lg p-4 mb-4">
            A
            <button className="btn btn-primary" onClick={() => {
                changePage("test");
            }}>
                Test
            </button>
        </div>
        <div className="m-4 bg-base-100 shadow-lg rounded-lg p-4 mb-4">
            B
        </div>
        <div className="m-4 bg-base-100 shadow-lg rounded-lg p-4 mb-4">
            C
        </div>
    </>
}
export default page;