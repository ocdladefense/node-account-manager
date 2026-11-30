
export default function CheckboxStatus({ label, value }) {
    return (
        <div>
            <p className="text-sm block font-semibold mb-2">{label}</p>
            <input
                type="checkbox"
                className="checkbox ml-3 bg-blue-300"
                checked={value}
                disabled
            />
        </div>
    );
}
