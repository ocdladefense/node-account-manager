
export default function Info({ label, value }) {

    return (
        <div>
            <div className="form-field gap-1 rounded">
                <label className=" block text-sm font-semibold mb-2">{label}</label>
                <p className="text-sm">{value}</p>
            </div>
        </div>
    );




}
