import { createApp } from 'https://unpkg.com/vue@3/dist/vue.esm-browser.js'
import Navbar from '../components/Navbar.js'
import Footer from '../components/Footer.js'

const app = createApp({
    components: {
        Navbar,
        Footer
    },
    data(){
        return {
            title : "CryptoX",
            myLinks: [],
            text: "Copyright © WDC 2025. All rights reserved."
        }
    },
    async mounted() {
        await this.updateNavLinks();
    },
    methods: {
        async updateNavLinks() {
            try {
                const response = await fetch('/users/session');
                const sessionData = await response.json();

                if (response.ok && sessionData.loggedIn) {
                    this.myLinks = [
                        {
                            label: "Dashboard",
                            url: "/users/dashboard"
                        },
                        {
                            label: "Log Out",
                            url: "/users/logout"
                        }
                    ];
                } else {
                    this.myLinks = [
                        {
                            label: "Log In",
                            url: "/login.html"
                        },
                        {
                            label: "Sign up",
                            url: "/signup.html"
                        }
                    ];
                }
            } catch (error) {
                console.error("Error fetching session status:", error);

                this.myLinks = [
                    {
                        label: "Log In",
                        url: "/login.html"
                    },
                    {
                        label: "Sign up",
                        url: "/signup.html"
                    }
                ];
            }
        }
    }
});

app.component("navbar",Navbar);
app.component("footerend",Footer);
app.mount("#home");
