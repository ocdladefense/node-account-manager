import "../../css/form.css";
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useOutletContext } from "react-router-dom";
import { getContactQuery } from "./query.js";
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








export default function Contact() {

    const { client } = useOutletContext();
    const navigate = useNavigate();
    let { contactId } = useParams();
    contactId = contactId || getCookie('contact_id');

    const [contact, setContact] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);


    useEffect(() => {
        async function fetchContact() {
            const contactQuery = getContactQuery(contactId);

            try
            {
                setLoading(true);
                const response = await client.query(contactQuery);
                setContact(response.records[0]);
            } catch (err)
            {
                setError(err);
                console.error("Error fetching contact:", err);
            } finally
            {
                setLoading(false);
            }
        }

        fetchContact();
    }, []); // dependency array for the useEffect hook, controls when the effects runs (every change to contactId or client)

    // navigate() is a React Router hook that changes the URL
    // First argument /contacts/${contactId}/edit - The URL path to navigate to
    // Second argument { state: { contact } } - This passes data along with the navigation
    const handleEdit = () => {
        navigate(`/profile/${contactId}/edit`, { state: { contact } });
    };



    const normalActions = {
        "edit": { action: handleEdit, buttonType: "button", label: "Edit Contact" }
    };





    return (
        <div className="container mx-auto px-2 mt-[28px]">

            {loading && <p>Loading...</p>}
            {error && <p className="text-red-500">Error loading contact</p>}

            {contact && (
                <div className="">

                    <div className=" mb-2">
                        <h1 className="text-2xl font-bold">{contact.Salutation || ''} {contact.Name}</h1>
                        {contact.Ocdla_Organization__c}
                    </div>


                    <div className="horizontal-menu">
                        <ButtonSmall
                            label="Edit"
                            buttonType="button"
                            action={handleEdit}
                        />


                        <ButtonSmall action={() => {/* Show the expert witness info */ }} label="Expert Witness Info" />



                        <ButtonSmall action={() => {/* Show the expert witness info */ }} label="Legislative Advocacy" />

                    </div>




                    {/* Membership: Status & Expiration*/}
                    <Section cols={2}>
                        <Info label="Membership Status" value={contact.Ocdla_Member_Status__c} />
                        <DateDisplay label="Membership Expiration" value={contact.Ocdla_Membership_Expiration_Date__c} type="Date" />
                        <Info label="Organization" value={contact.Ocdla_Organization__c} />
                        <CheckboxStatus label="Expert Witness" value={contact.Ocdla_Is_Expert_Witness__c} />
                    </Section>




                    {/* Contact Information: Phone, Fax, Email */}
                    <Section cols={2}>
                        <Email label="Email" value={contact.Email} privacy={false} />
                        <Phone label="Phone" value={contact.Phone} privacy={false} />
                        <Phone label="Cell" value={contact.Ocdla_Cell_Phone__c} privacy={true} />
                        <Phone label="Fax" value={contact.Fax} privacy={false} />
                        <Website label="Website" value={contact.Ocdla_Website__c} />
                    </Section>



                    {/* Bar Number and License */}
                    <Section cols={2}>
                        <Info label="Bar Number" value={contact.Ocdla_Bar_Number__c} />
                        <Info label="Investigator License Number" value={contact.Ocdla_Investigator_License_Number__c} />
                    </Section>








                    {/* Mailing Address */}
                    <Section cols={4}>
                        <Info label="Street" value={contact.MailingAddress?.street} />
                        <Info label="City" value={contact.MailingAddress?.city} />
                        <Info label="State" value={contact.MailingAddress?.state} />
                        <Info label="Zip" value={contact.MailingAddress?.postalCode} />
                    </Section>








                    {/* Edit Button */}
                    <ButtonSmall action={handleEdit} label="Edit" />
                </div>
            )}
        </div>
    );
}
