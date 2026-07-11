export default function Background({ children }:{ children: any }){
    return (
        <div className="fixed -z-2 h-screen w-screen left-0 top-0"
            onContextMenu={e => e.preventDefault()}
        >
            <div className="-z-1 h-full rounded-lg flex flex-col
                bg-linear-to-br from-base-100 to-base-200
            ">
                { children }
            </div>
        </div>
    );
}
