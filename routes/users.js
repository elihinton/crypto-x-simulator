var express = require("express");
var router = express.Router();
const bcrypt = require("bcrypt");
const Database = require("better-sqlite3");
const db = new Database("exchange.db");

/* GET users listing. */
router.get("/", function (req, res, next) {
  res.send("respond with a resource");
});

router.post("/signup", async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password || typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ error: "Invalid email or password." });
  }

  try {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const statement = db.prepare(
      `INSERT INTO USERS (email, password) VALUES (?, ?)`
    );

    const result = statement.run(email, hashedPassword);
    req.session.userId = result.lastInsertRowid;
    res.status(201).json({ status: "success", userId: result.lastInsertRowid });

  } catch (err) {
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ error: "User with this email already exists." });
    }
    console.error("Signup Error:", err);
    res.status(500).json({ error: "An unexpected error occurred during signup." });
  }
});

router.get("/session", (req, res) => {
  if (req.session && req.session.userId) {
    const userStmt = db.prepare("SELECT email FROM users WHERE id = ?");
    const user = userStmt.get(req.session.userId);

    if (user) {
      res.json({
        loggedIn: true,
        email: user.email,
        userId: req.session.userId,
      });
    } else {
      res
        .status(404)
        .json({ loggedIn: false, error: "user lookup failed for session" });
    }
  } else {
    res.status(401).json({ loggedIn: false, error: "not logged in" });
  }
});

router.get("/balances", (req, res) => {
  try {
    const stmt = db.prepare(
      "SELECT btc_balance, eth_balance, usdt_balance, bnb_balance, sol_balance FROM users WHERE id = ?"
    );
    const balances = stmt.get(req.session.userId);

    if (balances) {
      res.json({
        btc: balances.btc_balance,
        eth: balances.eth_balance,
        usdt: balances.usdt_balance,
        bnb: balances.bnb_balance,
        sol: balances.sol_balance,
      });
    } else {
      console.error(`no balances found for user`);
      res.status(500).json({ error: "Data missing." });
    }
  } catch (dbError) {
    console.error(`balances db error`, dbError);
    res.status(500).json({ error: "Server error." });
  }
});

const COINGECKO_API_KEY =
  process.env.COINGECKO_API_KEY || "CG-rbRfpV7Gf14wgvYBkDh7yC6W";

router.get("/prices/aud", async (req, res) => {
  const coinIds = "bitcoin,ethereum,tether,binancecoin,solana";
  const vsCurrency = "aud";

  let apiUrl = `https://api.coingecko.com/api/v3/simple/price?ids=${coinIds}&vs_currencies=${vsCurrency}`;

  try {
    const apiResponse = await fetch(apiUrl, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "x-cg-demo-api-key": COINGECKO_API_KEY,
      },
    });
    const data = await apiResponse.json();
    const formattedPrices = {
      btc: data.bitcoin?.aud,
      eth: data.ethereum?.aud,
      usdt: data.tether?.aud,
      bnb: data.binancecoin?.aud,
      sol: data.solana?.aud,
    };

    res.json(formattedPrices);
  } catch (error) {
    console.error("Error processing prices");
    res.status(500).json({ error: "Failed due to a server error." });
  }
});

router.post("/login", async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password || typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ error: "Invalid credentials format." });
  }

  const statement = db.prepare(
    "SELECT id, password, email FROM users WHERE email = ?"
  );
  const user = statement.get(email);

  if (!user) {
    return res.status(401).json({ error: "Invalid credentials." });
  }

  const validPassword = await bcrypt.compare(password, user.password);

  if (!validPassword) {
    return res.status(401).json({ error: "Invalid credentials." });
  }

  const loginStatement = db.prepare(
    "INSERT INTO LOGINS (user_id, login_time) VALUES (?, ?)"
  );
  loginStatement.run(user.id, Date.now());

  req.session.userId = user.id;
  res.status(200).json({ status: "loggedIn", email: user.email });
});


const balances = [
  "btc_balance",
  "eth_balance",
  "usdt_balance",
  "bnb_balance",
  "sol_balance",
  "cash_balance",
];

router.post("/withdraw", async (req, res) => {
  const { currency, amount } = req.body;

  if (!balances.includes(currency)) {
    return res.status(400).json("Invalid currency!");
  }

  if (typeof amount !== 'string' || amount <= 0) {
    return res.status(400).json({ error: "Invalid amount" });
  }

  const userId = req.session.userId;

  const getBalanceStmt = db.prepare(
    `SELECT ${currency} FROM users WHERE id = ?`
  );
  const row = getBalanceStmt.get(userId);

  if (!row) {
    return res.status(404).json({ error: "User not found" });
  }

  const currentBalance = row[currency];

  if (currentBalance < amount) {
    return res.status(401).json({ error: "Insufficient funds" });
  }

  const statement = db.prepare(
    `UPDATE users SET ${currency} = ${currency} - ? WHERE id = ?`
  );

  statement.run(amount, userId);

  res.status(200).json({
    withdrawAmount: amount,
  });
});

router.post("/deposit", async (req, res) => {
  const { currency, amount } = req.body;
  if (!balances.includes(currency)) {
    return res.status(400).json("Invalid currency!");
  }

  if (typeof amount !== 'string' || amount <= 0) {
    return res.status(400).json({ error: "Invalid amount" });
  }

  console.log(currency, amount);

  const statement = db.prepare(
    `UPDATE users SET ${currency} = ${currency} + ? WHERE id = ?`
  );

  const userId = req.session.userId;

  statement.run(amount, userId);

  return res.status(200).json({
    depositAmount: amount,
  });
});

router.post("/swapcurrency", async (req, res) => {
  try {
    const { currFrom, currTo, currFromNumber } = req.body;

    const fromAmount = parseFloat(currFromNumber);
    if (!currFrom || !currTo || fromAmount <= 0) {
      return res.status(400).json({
        message: "Invalid input data",
        status: "FAILURE",
      });
    }

    const coinIdMap = {
      btc: "bitcoin",
      eth: "ethereum",
      usdt: "tether",
      bnb: "binancecoin",
      sol: "solana",
    };

    const currencyFrom = currFrom.toLowerCase();
    const currencyTo = currTo.toLowerCase();
    const coinFromId = coinIdMap[currencyFrom];
    const coinToId = coinIdMap[currencyTo];

    if (!coinFromId || !coinToId) {
      return res.status(400).json({
        message: "Unsupported currency",
        status: "FAILURE",
      });
    }

    const COINGECKO_API_KEY =
      process.env.COINGECKO_API_KEY || "CG-rbRfpV7Gf14wgvYBkDh7yC6W";
    const url = `https://api.coingecko.com/api/v3/simple/price?ids=${coinFromId},${coinToId}&vs_currencies=aud`;
    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "x-cg-demo-api-key": COINGECKO_API_KEY,
      },
    });

    const data = await response.json();
    if (!response.ok || !data[coinFromId] || !data[coinToId]) {
      return res.status(500).json({
        message: "Failed to fetch currency prices",
        status: "FAILURE",
      });
    }

    const priceCurrFrom = data[coinFromId].aud;
    const priceCurrTo = data[coinToId].aud;
    if (priceCurrFrom * fromAmount < priceCurrTo) {
      return res.status(401).json({
        message: `Insufficient transfer amount of ${fromAmount} ${currencyFrom}`,
        status: "FAILURE",
      });
    }

    const userId = req.session.userId;
    if (!userId) {
      return res.status(401).json({
        message: "User not authenticated",
        status: "FAILURE",
      });
    }
    const query = db.prepare(
      `SELECT ${currencyFrom}_balance FROM users WHERE id = ?`
    );
    const row = query.get(userId);
    if (!row || typeof row[`${currencyFrom}_balance`] !== "number") {
      return res.status(500).json({
        message: "User balance data missing or corrupted",
        status: "FAILURE",
      });
    }
    const currFromBalance = row[`${currencyFrom}_balance`];
    if (currFromBalance < fromAmount) {
      return res.status(401).json({
        message: `Insufficient ${currencyFrom} balance`,
        status: "FAILURE",
      });
    }

    const newCurrFromBalance = currFromBalance - fromAmount;
    const convertedAmount = (priceCurrFrom * fromAmount) / priceCurrTo;
    const targetQuery = db.prepare(
      `SELECT ${currencyTo}_balance FROM users WHERE id = ?`
    );
    const targetRow = targetQuery.get(userId);
    const currToBalance = targetRow
      ? targetRow[`${currencyTo}_balance`] || 0
      : 0;

    const newCurrToBalance = currToBalance + convertedAmount;

    const updateQuery = db.prepare(
      `UPDATE users SET ${currencyFrom}_balance = ?, ${currencyTo}_balance = ? WHERE id = ?`
    );
    updateQuery.run(newCurrFromBalance, newCurrToBalance, userId);

    return res.status(200).json({
      message: "Successful transfer",
      status: "SUCCESS",
    });
  } catch (e) {
    console.error("Server Error in /swapcurrency cooked:", e);
    return res.status(500).json({
      message: "Server Error",
      status: "FAILURE",
    });
  }
});

router.get("/logout", (req, res) => {
    if (req.session) {
        req.session.destroy(err => {
            if (err) {
                return res.status(500).send("Could not log out.");
            }
            res.clearCookie('connect.sid');
            res.redirect('/home.html');
        });
    } else {
        res.redirect('/home.html');
    }
});

router.get("/dashboard", (req, res) => {
  res.redirect("/user_dashboard.html");
});

module.exports = router;
