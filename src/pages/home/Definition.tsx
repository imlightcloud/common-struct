import { changePage } from "../lib";

const page = {
    title: "主页",
    panel: {
        mode: "hide",
        width: "w-0",
        content: <>Hello Panel</>
    },
    body: <>
        <div className="m-4 bg-base-100 shadow-lg rounded-lg p-4 mb-4">
            A
            <button className="btn btn-primary" onClick={() => {
                changePage("test");
            }} data-tip="Change Page">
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