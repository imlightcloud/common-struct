import { changePage } from "../lib";

const page = {
    title: "主页",
    panel: {
        mode: "custom",
        content: <>Hello Panel</>
    },
    body: <>
        <div className="m-4 bg-base-100 shadow-lg rounded-lg p-4 mb-4">
            <button className="btn btn-primary" onClick={() => {
                changePage("test");
            }}>
                Go to test
            </button>
        </div>
        <div className="m-4 bg-base-100 shadow-lg rounded-lg p-4 mb-4">
            asd
        </div>
        <div className="m-4 bg-base-100 shadow-lg rounded-lg p-4 mb-4">
            asd
        </div>
    </>
}
export default page;