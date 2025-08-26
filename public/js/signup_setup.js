import { createApp } from "https://unpkg.com/vue@3/dist/vue.esm-browser.js";
import Navbar from "../components/Navbar.js";
import Footer from "../components/Footer.js";
import FormSection from "../components/FormSection.js";
import hashPassword from "./hash_password.js";

const app = createApp({
  data() {
    return {
      title: "CryptoX",
      myLinks: [
        { label: "Home", url: "/" },
        { label: "Log In", url: "/login.html" },
      ],
      text: "Copyright © WDC 2025. All rights reserved.",
      formTitle: "Sign Up",
      formLabels: ["Email: ", "Password: "],
      formInputTypes: [
        {
            type: "text",
            name: "email"
        },
        {
            type: "password",
            name: "password"
        }
      ]
    };
  },
});

app.component("navbar", Navbar);
app.component("formsection", FormSection);
app.component("footerend", Footer);

app.mount("#signup");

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

    validateSignupData(data);
  });
});

async function validateSignupData(data) {
    if (!data.email || !data.password) {
        alert("Please fill out all fields.");
        return;
    }

  const regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  if (!regex.test(data.email)) {
    alert("Invalid Email");
    return;
  }

    // const password = await hashPassword(data.password);
    const password = data.password;
    const email = data.email;


    const response = await fetch('/users/signup', {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            email: email,
            password: password
        })
    });
    if (response.ok){
        alert("sucessfully signed up, you can now log in");
    } else {
        console.error("sign up unsuccessful");
        alert("sign up was unsuccessful");
    }
}
