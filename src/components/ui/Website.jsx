
export default function Website({ label, value }) {

    return (
        <div>
            <div className="form-field gap-1 rounded">
                <label class="block text-sm font-semibold mb-2">{label}</label>
                <a href={value} target="_blank" rel="noopener noreferrer" className="text-xl text-blue-600 underline break-all">
                    {value}
                </a>
            </div>
        </div>
    );




}
