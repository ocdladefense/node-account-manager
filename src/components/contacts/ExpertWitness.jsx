import "../../css/form.css";
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useOutletContext } from "react-router-dom";
import Info from "../ui/formatters/Info.jsx";
import Phone from "../ui/formatters/Phone.jsx";
import Email from "../ui/formatters/Email.jsx";
import CheckboxStatus from "../ui/form/CheckboxStatus.jsx";
import Website from "../ui/formatters/Website.jsx";
import DateDisplay from "../ui/formatters/DateDisplay.jsx";
import Button, { ButtonSmall } from "../ux/Button.jsx";
import Actions from "../ux/Actions.jsx";
import Section from "../ui/layout/Section.jsx";
import { getCookie } from "@ocdla/salesforce/CookieUtils.js";



export default function ExpertWitness({ contact }) {
    const { client } = useOutletContext();
    const navigate = useNavigate();

    let { contactId } = useParams();

    contactId = contactId || getCookie('contact_id');

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const handleEditExpert = () => {
        navigate(`/profile/${contactId}/expert`, { state: { contact } });
    };

    const conditionalActions = {
        "edit-expert": { action: handleEditExpert, buttonType: "button", label: "Edit Expert Witness" }
    };


    return (


        <div className="border border-black/25 mb-4 p-4 rounded bg-blue-50 section">
            <fieldset className=" rounded p-4 mb-4 bg-blue-50">

                <legend className="text-xl font-semibold">Expert Witness</legend>

                <div className="border border-black/25 p-4 rounded grid grid-cols-3 gap-4 mb-2">
                    <CheckboxStatus label="State Expert:" value={contact.Ocdla_Is_State_Expert__c} />
                    <CheckboxStatus label="In Witness Directory:" value={contact.Include_in_Expert_Witness_Directory__c} />
                    <CheckboxStatus label="Update Email Sent:" value={contact.ExpertWitnessUpdateEmailSent__c} />
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm"></div>

                <div className="border border-black/25 p-4 rounded grid grid-cols-2 gap-4 mb-2 text-sm">
                    <Info label="Primary Area:" value={contact.Ocdla_Expert_Witness_Primary__c} />
                    <Info label="Other Area:" value={contact.Ocdla_Expert_Witness_Other_Areas__c} />
                </div>
                {/*Timezones are acting werid with this*/}
                <div className="border border-black/25 p-4 rounded grid grid-cols-2 gap-4 mb-2 text-sm">
                    <DateDisplay label="Update Date:" value={contact.ExpertWitnessUpdateDateSent__c} type="DateTime" />
                    <DateDisplay label="Last Updated:" value={contact.Ocdla_Expert_Witness_Last_Updated__c} type="Date" />
                </div>
                <div className="border border-black/25 p-4 rounded grid grid-cols-3 gap-4 mb-2 text-sm">
                    <Info label="Travel Availability:" value={contact.Ocdla_Expert_Travel_Availability__c} />
                    <DateDisplay label="Unavailable Start:" value={contact.Ocdla_Expert_Unavailability_Start_Date__c} type="Date" />
                    <DateDisplay label="Unavailable End:" value={contact.Ocdla_Expert_Unavailability_End_Date__c} type="Date" />
                </div>
                <div className="border border-black/25 p-4 rounded grid grid-cols-2 gap-4 mb-2 text-sm">
                    <Info label="Minimum Hours:" value={contact.Ocdla_Expert_Minimum_Hours__c} />
                    <Info label="Hourly Rate:" value={contact.Ocdla_Expert_Hourly_Rate__c} />
                </div>
                <div className="border border-black/25 p-4 rounded grid grid-cols-2 gap-4 mb-2 text-sm">
                    <Info label="Comments:" value={contact.Ocdla_Expert_Comments__c} />
                </div>
            </fieldset>

            {/* Button */}
            <ButtonSmall action={handleEditExpert} label="Expert Witness Info" />
        </div>
    );
}
