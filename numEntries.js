const Database = require("better-sqlite3");
const db = new Database("exchange.db");

const statement = db.prepare(`SELECT COUNT(*) FROM users`);
const statement2 = db.prepare(`SELECT COUNT(*) FROM logins`);

const result = statement.get();
const result2 = statement2.get();

console.log("Number of users:", result["COUNT(*)"]);
console.log("Number of logins:", result2["COUNT(*)"]);
