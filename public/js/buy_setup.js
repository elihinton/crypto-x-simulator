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
            myLinks: [
                { label: 'Home', url: '/' },
                { label: 'Dashboard', url: '/users/dashboard' },
                { label: 'Logout', url: '/users/logout' }
            ],
            footerText: '© 2025 CryptoX Simulator. All rights reserved.',
        }
    }
});

app.component("navbar",Navbar);
app.component("footerend",Footer);
app.mount("#buy");