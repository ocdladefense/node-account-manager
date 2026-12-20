export default function Section({ cols = null, children, label }) {
    const gridClass =
        cols === 1 ? "grid grid-cols-1" :
            cols === 2 ? "grid grid-cols-2" :
                cols === 3 ? "grid grid-cols-3" :
                    cols === 4 ? "grid grid-cols-4" : "";

    return (
        <div className={`form-section border border-black/10 mt-8 rounded p-4 mb-4  ${gridClass} gap-4`}>
            {label && <h2 className="text-sm font-semibold mb-4">{label}</h2>}
            {children}
        </div>
    );
}
