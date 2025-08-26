import { createApp } from 'https://unpkg.com/vue@3.5.14/dist/vue.esm-browser.js';
import Navbar from '../components/Navbar.js';
import Footer from '../components/Footer.js';

const appConfig = {
    components: {
        'navbar': Navbar,
        'footerend': Footer,
    },
    data() {
        return {
            navbarTitle: 'CryptoX',
            navbarLinks: [
                { label: 'Home', url: '/' },
                { label: 'Logout', url: '/users/logout' }
            ],
            footerText: '© 2025 CryptoX Simulator. All rights reserved.',
            userEmail: null,
            balances: null,
            cryptoPrices: null,
        };
    },
    computed: {
        totalHoldingsValue() {
            if (!this.balances || !this.cryptoPrices) {
                return 0;
            }

            return Object.keys(this.balances).reduce((total, coin) => {
                const balanceAmount = this.balances[coin] || 0;
                const pricePerCoin = this.cryptoPrices[coin] || 0;
                const valueOfHolding = balanceAmount * pricePerCoin;
                return total + valueOfHolding;
            }, 0);
        }
    },

    methods: {
        async fetchUserData() {
            try {
                const sessionResponse = await fetch('/users/session');
                if (sessionResponse.ok) {
                    const sessionData = await sessionResponse.json();
                    if (sessionData.loggedIn && sessionData.email) {
                        this.userEmail = sessionData.email;
                        await this.fetchUserBalances();
                    } else {
                        console.log('User not logged in, redirecting to login.');
                        window.location.href = '/login.html';
                    }
                } else {
                    console.error('Could not fetch session status, redirecting to login:', sessionResponse.status);
                    window.location.href = '/login.html';
                }
            } catch (error) {
                console.error('Error fetching user session status, redirecting to login:', error);
                window.location.href = '/login.html';
            }
        },

        async fetchUserBalances() {
            try {
                const response = await fetch('/users/balances');
                if (response.ok) {
                    this.balances = await response.json();
                } else {
                    this.balances = {};
                    console.error('Could not get your crypto balances from the server.', response.status);
                }
            } catch (error) {
                console.error('error trying to get crypto balances:', error);
                this.balances = {};
            }
        },

        async fetchCryptoPrices() {
            try {
                const response = await fetch('/users/prices/aud');
                if (response.ok) {
                    this.cryptoPrices = await response.json();
                } else {
                    this.cryptoPrices = {};
                    console.error('Unable to retrieve crypto prices:', response.status);
                }
            } catch (error) {
                console.error('Error trying to get crypto prices:', error);
                this.cryptoPrices = {};
            }
        },

        formatCurrency(value) {
            if (typeof value !== 'number') {
                return 'N/A';
            }
            if (value === 0) {
                return '0.00';
            }

            const absValue = Math.abs(value);

            if (absValue < 1) {
                return value.toFixed(6);
            }

            return value.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            });
        }
    },

    async mounted() {
        await this.fetchUserData();
        await this.fetchCryptoPrices();
    }
};

const app = createApp(appConfig);
app.mount('#app');
