require("dotenv").config();

// Optional DNS override (needed on some Windows networks for MongoDB Atlas SRV lookups)
if (process.env.USE_GOOGLE_DNS === "true") {
  require("dns").setServers(["8.8.8.8", "8.8.4.4"]);
}

const app = require("./src/app");
const connectToDB = require("./src/config/database");

const PORT = process.env.PORT || 3000;

connectToDB();

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
