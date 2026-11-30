import { Outlet, Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import Header from "./layout/Header";
import Footer from "./layout/Footer";
import SalesforceRestApi from '@ocdla/salesforce/SalesforceRestApi.js';
import { getCookie } from '@ocdla/salesforce/CookieUtils.js';
import Menu from './navigation/Menu.jsx';
import ToastProvider from "./ui/notifications/ToastProvider";
import LoginPrompt from './ui/LoginPrompt.jsx';
import faviconUrl from '../images/logos/favicon.png';



let client;


function hasAccessToken() {

    let url = getCookie("instance_url");
    let token = getCookie("access_token");

    return !!token;
}

// @jbernal - previously in index.js
// Retrieve video data and related thumbnail data.
/**
 * Gets the API client for making requests to the Salesforce API.
 * @returns {Promise<SalesforceRestApi>} A promise that resolves with the API client.
 */
async function getApiClient() {

    let sessionInstanceUrl, sessionAccessToken;
    let url, token, userId;


    if (hasAccessToken())
    {
        url = getCookie("instance_url");
        token = getCookie("access_token");
        userId = getCookie("user_id");
        if (url == "undefined" || token == "undefined" || userId == "undefined")
        {
            console.error("App.jsx: Url, token, or userId error in app.jsx", url, token, userId);
        }
    }
    else
    {
        throw new Error("YOU HAVE NOT LOGGED IN!");
        // If no access token is found, fetch a new one from the server.
        let applicationTokens = await fetch("/connect").then(resp => resp.json());
        if (applicationTokens.error)
        {
            throw new Error("App.jsx: ", applicationTokens.error, applicationTokens.error_description);
        }
        url = applicationTokens.instance_url;
        token = applicationTokens.access_token;
        userId = applicationTokens.user_id;
    }


    let application = new SalesforceRestApi(url, token, userId);

    return application;
}



/**
 * Renders the main application layout, including the header, menu, and content area. It also manages the API client state and handles loading.
 * @returns {React.JSX.Element} The main application layout.
 */
export default function App() {

    const [client, setClient] = useState(null);
    const [appReady, setAppReady] = useState(false);

    useEffect(() => {
        let link = document.querySelector("link[rel*='icon']");
        if (!link)
        {
            link = document.createElement("link");
            link.rel = "icon";
            document.head.appendChild(link);
        }
        link.type = "image/png";
        link.href = faviconUrl;
    }, []);

    useEffect(() => {
        async function fn() {
            try
            {
                const apiClient = await getApiClient();

                setClient(apiClient);
                setAppReady(true);
            } catch (err)
            {
                console.log("Auth notice:", err.message);
                setAppReady(false);
            }
        }
        fn();
    }, []);


    return (
        <ToastProvider>
            <div className="mx-auto" style={{ maxWidth: 2000 }}>
                <Header client={client} />
                <div className="w-full h-[30px] bg-gray-300 hidden md:block">
                    <label htmlFor="my-drawer-3" className="btn drawer-button items-center text-sm w-20">
                        Menu
                    </label>
                </div>
                <div className='block md:flex w-full' style={{ minHeight: "calc(100vh - 60px)" }}>
                    <div className="drawer md:drawer-open w-full md:w-1/6" style={{ display: "flex", flexDirection: "column", alignItems: "stretch" }}>
                        <Menu className="flex-1" />
                    </div>
                    <div className="w-full md:w-5/6 px-2 mt-7">
                        {appReady ? <Outlet context={{ client }} /> : <LoginPrompt />}
                    </div>
                </div>
                <Footer />
            </div>
        </ToastProvider>
    );
}

