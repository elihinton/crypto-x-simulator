# Crypto-X Simulator

## 🚀 Project Description

CryptoX Simulator is a web application that emulates the experience of using a real cryptocurrency exchange without involving actual money. Built for educational purposes, it allows users to simulate crypto trading activities in a safe, controlled environment. Users can register an account, manage a virtual wallet, view real-time cryptocurrency prices (via the CoinGecko API), and perform transactions such as deposits, withdrawals and swaps between major coins.

The platform aims to help beginners and other interested individuals gain experience with cryptocurrency trading, investment strategies, and wallet management—all without financial risk.


## Setup instructions for running the app:

1) run: node init-db.js
2) run: npm run start
3) visit 'http://localhost:3000'

## List of Features & Funtionalities
### ✅ User Management
- User Registration & Login with validation
- Session-based Authentication using express-session
- Login Tracking with timestamped entries

### 💼 Wallet & Dashboard
- Virtual Wallet showing user balances per cryptocurrency
- Live Price Display using CoinGecko API
- Authenticated User Dashboard built with Vue.js

### 🔁 Transactions (Simulated)
- Deposit and Withdraw Funds 
- Cryptocurrency Swapping at real-time market rates

### ⚙️ Backend & Database
- Express.js Server using RESTful API endpoints
- SQLite Database with persistent storage for users, logins, and transactions
- Better-SQLite3 for efficient SQL query execution

### 🌐 API Integration
- CoinGecko API integration for real-time market pricing
- Caching & Throttling (Planned) to handle rate limits and improve performance

### 🛠️ Development & Testing
- Modular Frontend Components with reusable Vue components (e.g., forms, navbar)
- Responsive UI with user-friendly onboarding and tooltips 

## 🪲 Known bugs or limitations

The main limitation of the site is the coinGecko API rate limits. If the users fetch coin prices or swap too many times, the free plan of the API gets rate limited and users can no longer can use features which require it.


