
export default function DateDisplay({
    label,
    value,
    type,
    textClassName = "text-sm",
    labelClassName = " block text-sm font-semibold mb-2",
    month = "long"
}) {

    let formattedData;
    const formatDateTime = (dateString) => {
        const date = new Date(dateString);

        return date.toLocaleString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
        });
    };

    const formatDate = (dateString) => {
        const dateOnly = dateString.split("T")[0];
        const date = new Date(dateOnly + "T00:00:00");

        return date.toLocaleDateString("en-US", {
            year: "numeric",
            month: month,
            day: "numeric",
        });
    };




    if (value == null)
    {
        return (
            <div>
                <div className="form-field gap-1 rounded">
                    <label className="text-sm block font-semibold mb-2">{label}</label>
                    <p className={textClassName}>-</p>
                </div>
            </div>
        );
    }

    formattedData = type == "DateTime" ? formatDateTime(value) : formatDate(value);


    return (
        <div>
            <div className="form-fieldgap-1 rounded">
                <label className={labelClassName}>{label}</label>
                <p className={textClassName}>{formattedData}</p>
            </div>
        </div>
    );

}
