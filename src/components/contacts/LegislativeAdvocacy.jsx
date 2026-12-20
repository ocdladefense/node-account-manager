
import Section from "../ui/layout/Section.jsx";
import ButtonSmall from "../ux/Button.jsx";


export default function LegislativeAdvocacy({ contact }) {



    return (
        <>
            {/* Legislative Advocacy Opt Out*/}
            < Section cols={1} label="Legislative Advocacy" >
                <p>Click the checkbox, below, if you do not wish to receive legislative advocacy communications specific to your legislative districts.</p>
                <CheckboxStatus label="Opt Out" value={contact.LegislativeAdvocacyOptIn__c} />
            </Section>

            <Section label="OCDLA Home Address Disclaimer">
                <p>The home address fields are provided for your convenience in order to lookup your legislative districts. OCDLA will not store this information and will never send you communications at your home address. Note: information you previously provided to OCDLA may be displayed for informational purposes and will be removed upon save. There may be a delay of several minutes before your legislative districts are updated on this page.</p>
                <ButtonSmall label="Legislative Districts Lookup" />
            </Section>
        </>
    );
}
