import { useLocation } from 'react-router-dom';
import { IoHomeOutline } from "react-icons/io5";
import { MdAccountBalance, MdPayment } from "react-icons/md";
import { VscAccount, VscSymbolEvent } from "react-icons/vsc";
import { RiContactsBook2Line } from "react-icons/ri";
import { LuPackageOpen } from "react-icons/lu";
import { TbPackages } from "react-icons/tb";
import { MdDescription, MdCloudUpload } from "react-icons/md";
import { IoIosHammer } from "react-icons/io";
import { SlEnvolopeLetter } from "react-icons/sl";

export default function Menu() {
    const location = useLocation();
    let currentPath = location.pathname;
    const routePatterns = {
        account: /\/account$/,
        contacts: /\/account\/contacts$/,
        orders: /\/account\/orders$/,
        invoices: /\/account\/invoices$/,
        profile: /\/profile\/[0-9A-Za-z]+$/,
        order: /\/order\/[0-9A-Za-z]+$/,
        invoice: /\/invoice\/[0-9A-Za-z]+$/,
        documents: /\/documents$/,
        upload: /\/upload$/,
        jobs: /\/jobs$/
    };

    let active = "bg-gray-300 hover:bg-gray-400";

    return (
        <>
            <input id="my-drawer-3" type="checkbox" className="drawer-toggle" />



            <div className="drawer-side">
                <label htmlFor="my-drawer-3" aria-label="close sidebar" className="drawer-overlay"></label>
                <ul className="menu bg-base-200 min-h-full w-full p-4 rounded-lg text-small">




                    {/* Sidebar content here */}
                    <li className="mt-10 md:mt-0">
                        <a href="/" className={`p-2 font-semibold  ${currentPath == '/' ? active : ""}`}>
                            <IoHomeOutline className='' />
                            Home
                        </a>
                    </li>


                    <li>
                        <a href="/account" className={`p-2 font-semibold  ${currentPath.match(routePatterns.account) ? active : ""}`}>
                            <MdAccountBalance />
                            Account
                        </a>
                    </li>


                    <li>
                        <a href="/profile/main" className={`p-2 font-semibold  ${currentPath.match(routePatterns.profile) ? active : ''}`}>
                            <VscAccount />
                            Profile
                        </a>
                    </li>


                    <li>
                        <a href="/account/orders"
                            className={`p-2 font-semibold  ${currentPath.match(routePatterns.orders) || currentPath.match(routePatterns.order)
                                ? active : ''}`}>
                            <TbPackages />
                            Orders
                        </a>
                    </li>


                    <li>
                        <a href="/account/invoices"
                            className={`p-2 font-semibold  ${currentPath.match(routePatterns.invoices) || currentPath.match(routePatterns.invoice)
                                ? active : ''}`}>
                            <SlEnvolopeLetter />
                            Invoices
                        </a>
                    </li>


                    {/*
                    <li>
                        <a href="/documents" className={`p-2 font-semibold  ${currentPath.match(routePatterns.documents) ? active : ''}`}>
                            <MdDescription />
                            Documents
                        </a>
                    </li>


                    <li>
                        <a href="/upload" className={`p-2 font-semibold  ${currentPath.match(routePatterns.upload) ? active : ''}`}>
                            <MdCloudUpload />
                            Upload
                        </a>
                    </li>


              <li>
                         <a href=`/account/${process.env.SF_ACCOUNT_ID}/payments`"#" className={`p-2 font-semibold  ${currentPath.includes('payments') ? active : ''}`}>
                            <MdPayment />
                            Upcoming Payments
                        </a>
                    </li>
                    <li>
                        <a href=`/account/${process.env.SF_ACCOUNT_ID}/events'`"#" className={`p-2 font-semibold  ${currentPath.includes('events') ? active : ''}`}>
                            <VscSymbolEvent />
                            Seminars and Events
                        </a>
                    </li>     Restore commented out href links!!!! 
                    <li>
                        <a href="/jobs" className={`p-2 font-semibold  ${currentPath.match(routePatterns.jobs) ? active : ''}`}>
                            <IoIosHammer />
                            Jobs
                        </a>
                    </li>

                    */}


                    <li><a>Dashboard</a></li>

                    <li>
                        <details closed>
                            <summary>People</summary>
                            <ul>
                                <li><a>Members</a></li>
                                <li><a>Experts</a></li>
                                <li><a>Consortia</a></li>
                                <li><a>Legislators</a></li>
                            </ul>
                        </details>
                    </li>

                    <li>
                        <details closed>
                            <summary>Legislative Advocacy</summary>
                            <ul>
                                <li><a>My Legislators</a></li>
                            </ul>
                        </details>
                    </li>

                    <li>
                        <details closed>
                            <summary>Reports</summary>
                            <ul>
                                <li><a>CLE Reports</a></li>
                                <li><a>Order History</a></li>
                                <li><a>Donations</a></li>
                            </ul>
                        </details>
                    </li>

                    <li>
                        <details closed>
                            <summary>Events</summary>
                            <ul>
                                <li><a>Upcoming</a></li>
                                <li><a>Registered</a></li>
                                <li><a>Registration</a></li>
                            </ul>
                        </details>
                    </li>
                    <li>
                        <details closed>
                            <summary>Settings</summary>
                            <ul>
                                <li><a>Profile</a></li>
                                <li><a>Security</a></li>
                            </ul>
                        </details>
                    </li>
                    <li>
                        <details closed>
                            <summary>Resources</summary>
                            <ul>
                                <li><a>Bookmarks</a></li>
                                <li><a>Books Online</a></li>
                                <li><a>CLFB</a></li>
                                <li><a>Media Player</a></li>
                                <li><a>ORS</a></li>
                                <li><a>OAR</a></li>
                                <li><a>ORCP</a></li>
                            </ul>
                        </details>
                    </li>

                    <li>
                        <details closed>
                            <summary>Alerts</summary>
                        </details>
                    </li>
                </ul>
            </div>
        </>
    )
}

