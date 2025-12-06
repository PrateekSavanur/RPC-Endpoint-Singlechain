const express = require("express");
const redis = require("../redis/redisClient");
const forwardToNode = require("../services/forwarder");

const router = express.Router();

const CACHEABLE_METHODS = [
  "eth_blockNumber",
  "eth_getBalance",
  "eth_call",
  "eth_getTransactionByHash",
  "eth_getBlockByNumber",
];

function generateKey(body) {
  return `rpc:${JSON.stringify(body)}`;
}

router.post("/", async (req, res) => {
  const payload = req.body;
  if (!payload || !payload.method) {
    return res.status(400).json({ error: "Invalid JSON-RPC payload" });
  }

  const key = generateKey(payload);
  const isCacheable = CACHEABLE_METHODS.includes(payload.method);
  const forceFresh = req.query.fresh === "true";

  if (isCacheable && !forceFresh) {
    const cached = await redis.get(key);
    if (cached) {
      console.log("✅ Cache hit");
      return res.json(JSON.parse(cached));
    }
  }

  try {
    console.log("🌐 Forwarding to Alchemy");
    const response = await forwardToNode(payload);

    if (isCacheable) {
      await redis.set(key, JSON.stringify(response), { EX: 30 });
    }

    return res.json(response);
  } catch (error) {
    console.error(error.message);
    return res.status(500).json({ error: "RPC forwarding failed" });
  }
});

module.exports = router;
