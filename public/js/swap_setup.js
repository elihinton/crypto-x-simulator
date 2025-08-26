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
                { label: 'Dashboard', url: '/users/dashboard'},
                { label: 'Logout', url: '/users/logout' }
                ],
            text: '© 2025 CryptoX Simulator. All rights reserved.',
        }
    }
});

app.component("navbar",Navbar);
app.component("footerend",Footer);
app.mount("#swap");

const swapCurrency = async (currencyFrom,currencyTo,numberCurrencyFrom) => {
    try {
        const response = await fetch('/users/swapcurrency',{
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body : JSON.stringify({
                currFrom: currencyFrom,
                currTo: currencyTo,
                currFromNumber: numberCurrencyFrom
            })
        });
        const data = await response.json();
        return data;
    } catch (e){
        console.error("Error: ", e);
        return { message: "Error", status: "FAILURE" };
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const submitBtn = document.getElementById('swap-submit-btn');
    submitBtn.addEventListener('click', () => {
        // get selected currencies and number to exchange
        const currencyFrom = document.getElementById('select-transfer-from')?.value;
        const currencyTo = document.getElementById('select-transfer-to')?.value;
        const numberOfCurrencyFrom = document.getElementById('transfer-from-number')?.value;

        const feedbackSection = document.getElementById('transfer-feedback');
        feedbackSection.classList.add('red-bold');

        if (currencyFrom && currencyTo && numberOfCurrencyFrom){
            if (currencyFrom === currencyTo){
                feedbackSection.innerText = 'Currencies must be different';
                return;
            } else if (numberOfCurrencyFrom <= 0){
                feedbackSection.innerText = 'Number of coins exchanged must be greater than 0';
                return;
            }
            swapCurrency(currencyFrom,currencyTo,numberOfCurrencyFrom).then(data => {
                if (data.status === "SUCCESS"){
                    feedbackSection.classList.add('green-bold');
                    feedbackSection.classList.remove('red-bold');
                }
                feedbackSection.innerText = data.message;
            }).catch(e => {
                feedbackSection.innerText = 'Swap failed, try again';
                console.error('Swap error:', e);
            });
        } else {
            feedbackSection.innerText = 'Error occured';
            return;
        }
    })
})