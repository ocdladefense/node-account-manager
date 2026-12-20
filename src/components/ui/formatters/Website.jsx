
export default function Website({ label, value }) {

    return (
        <div>
            <div className="form-field gap-1 rounded">
                <label class="block text-sm font-semibold mb-2">{label}</label>
                <a href={"https://" + value} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 underline break-all">
                    {"https://" + value}
                </a>
            </div>
        </div>
    );




}
