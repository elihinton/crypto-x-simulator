import { createApp } from "https://unpkg.com/vue@3/dist/vue.esm-browser.js";
import Navbar from "../components/Navbar.js";
import Footer from "../components/Footer.js";
import FormSection from "../components/FormSection.js";

const app = createApp({
  data() {
    return {
      title: "CryptoX",
      myLinks: [{ label: "Home", url: "/" },
                { label: 'Dashboard', url: '/users/dashboard' },
                { label: 'Logout', url: '/users/logout' }
              ],
      text: "Copyright © WDC 2025. All rights reserved.",
      formTitle: "Deposit",
      formLabels: ["Currency: ", "Amount: "],
      formInputTypes: [
        {
          type: "text",
          name: "currency",
        },
        {
          type: "number",
          name: "amount",
        },
      ],
    };
  },
});

app.component("navbar", Navbar);
app.component("formsection", FormSection);
app.component("footerend", Footer);

app.mount("#login");

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("signupForm");
  if (!form) {
    console.error("Signup form not found!");
    return;
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());

    deposit(data);
  });
});

async function deposit(data) {
  console.log(data);
  try {
    const response = await fetch("/users/deposit", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        currency: data.currency,
        amount: data.amount,
      }),
    });
    const res = await response.json();

    if (response.ok) {
      window.location.href = "/user_dashboard.html";
      alert(`Successfully deposited ${res.depositAmount}`);
    }
  } catch (e) {
    window.location.href = "/user_dashboard.html";
    alert("deposit was unsuccessful");
  }
}
