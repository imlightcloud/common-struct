export default function Background({ children }:{ children: any }){
    return (
        <div className="fixed -z-2 h-screen w-screen left-0 top-0 px-6 py-4"> { /* Pre Background */ }
            <div className="-z-1 h-full rounded-lg shadow-lg flex flex-col
                bg-linear-to-br from-base-100 to-base-200
            "> { /* Real Background */ }
                { children }
            </div>
        </div>
    );
}