
export default function CheckboxStatus({ label, value }) {
    return (
        <div className="form-field">
            <label className="text-sm block font-semibold mb-2">{label}</label>
            <input
                type="checkbox"
                className="checkbox ml-3 bg-gray-300"
                checked={value}
                disabled
            />
        </div>
    );
}
