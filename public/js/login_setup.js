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
        { label: "Sign Up", url: "/signup.html" },
      ],
      text: "Copyright © WDC 2025. All rights reserved.",
      formTitle: "Log In",
      formLabels: ["Email: ", "Password: "],
      formInputTypes: [
        {
          type: "text",
          name: "email",
        },
        {
          type: "password",
          name: "password",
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

  try {
    const response = await fetch("/users/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: email,
        password: password,
      }),
    });
    const info = await response.json();

    if (response.ok) {
      alert("successfully logged in");
      window.location.href = "/user_dashboard.html";
    }
  } catch (e) {
    console.error("log in unsuccessful");
    alert("log in was unsuccessful");
  }
}
