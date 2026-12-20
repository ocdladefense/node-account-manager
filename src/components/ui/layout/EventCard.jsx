import DateDisplay from "../formatters/DateDisplay.jsx";
import { ButtonSmall } from "../../ux/Button.jsx";

export default function EventCard({ event, registerHandler }) {

    const shortDescription = event.Description__c
        ?.split(/(?<=[.!?])\s+/)
        .slice(0, 2)
        .join(" ");


    let link = "https://ocdla.my.site.com/OcdlaEvent?id=" + event.Id;

    return (
        <div className="card bg-base-100 card-md shadow-sm w-96">

            <div className="card-body">

                <h2 className="card-title">
                    {event.Name}
                </h2>

                {event.Start_Date__c && (
                    <DateDisplay
                        value={event.Start_Date__c}
                        type="Date"
                        textClassName="text-base"
                    />
                )}

                {shortDescription && (
                    <p>{shortDescription}</p>
                )}

                <div className=" card-actions">

                    <ButtonSmall
                        label="Register"
                        buttonType="button"
                        action={() => window.open(link, "_blank")}
                    />

                </div>

            </div>

        </div>
    );
}
