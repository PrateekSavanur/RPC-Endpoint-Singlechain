require("dotenv").config({ quiet: true });
const express = require("express");
const rateLimit = require("express-rate-limit");
const proxyRoute = require("./routes/proxy");

const app = express();
app.use(express.json());

const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100,
});

app.use("/rpc", limiter);
app.use("/rpc", proxyRoute);

app.listen(process.env.PORT, () => {
  console.log(`RPC Proxy running on port ${process.env.PORT}`);
});
