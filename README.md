# Ethereum RPC Proxy with Redis Cache

A lightweight, high-performance **JSON-RPC proxy server** built with **Node.js** and **Redis**, designed to forward blockchain requests to providers like **Alchemy / Infura** and cache responses for faster performance.

This proxy is suitable for applications that want to:

- Reduce RPC request costs
- Speed up repeated blockchain reads
- Monitor and control blockchain requests
- Add custom rate limits, logging, or authentication

---

## How It Works

1. Client sends a JSON-RPC request to the proxy.
2. The proxy checks **Redis** for a cached response.
3. If found → returns immediately.
4. If not found → forwards to **Alchemy / Infura**, stores the response in Redis, and returns it.

```
Client → RPC Proxy → (Redis Cache) → Alchemy / Infura → Ethereum Node
```

**Note:** This proxy does **not store private keys** and cannot sign transactions. Transactions must be signed locally and sent using `eth_sendRawTransaction`.

---

## Technology Stack

- Node.js + Express
- Redis (Caching)
- Axios (RPC forwarding)
- dotenv (Environment management)
- Ethereum Sepolia Testnet

---

## Project Structure

```
rpcendpoint/
│
├── src/
│   ├── index.js            # Entry point
│   ├── routes/
│   │   └── proxy.js        # RPC forwarder logic
│   ├── redis/
│   │   └── redisClient.js  # Redis setup
│
├── .env                    # Environment variables
├── package.json
└── README.md
```

---

## Features

- Supports all JSON-RPC methods
- Works with Sepolia testnet
- Redis caching by request key
- Fast repeated responses
- Forward signed transactions safely

---

## Setup Instructions

### 1. Install dependencies

```bash
npm install
```

If you get a missing module error:

```bash
npm install redis axios express dotenv
```

---

### 2. Start Redis (Docker recommended)

```bash
docker run -d --name redis-cache -p 6379:6379 redis
```

Verify:

```bash
docker ps
```

---

### 3. Configure `.env`

```
PORT=3000
REDIS_URL=redis://127.0.0.1:6379
ALCHEMY_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_API_KEY
```

---

### 4. Start the server

```bash
npm start
```

Expected output:

```
Redis connected
RPC Proxy running on http://localhost:3000
```

---

## Testing

### Get latest block

```bash
curl -X POST http://localhost:3000/rpc \
-H "Content-Type: application/json" \
-d '{
    "jsonrpc": "2.0",
    "method": "eth_blockNumber",
    "params": [],
    "id": 1
}'
```

- First call → forwarded to Alchemy
- Subsequent calls → served from Redis cache

### Get ETH balance

```json
{
  "jsonrpc": "2.0",
  "method": "eth_getBalance",
  "params": ["0xYourAddress", "latest"],
  "id": 2
}
```

---

## Sending Transactions

Transactions **must be signed locally** using tools like:

- MetaMask
- ethers.js
- Hardhat

Then send the signed transaction through the proxy using `eth_sendRawTransaction`:

```json
{
  "jsonrpc": "2.0",
  "method": "eth_sendRawTransaction",
  "params": ["0xSIGNED_TX_HEX"],
  "id": 3
}
```

The proxy forwards it to the network. The private key never leaves your machine.

---

## Redis Cache Logic

- Cache key example: `eth_getBalance_0xYourAddress_latest`
- Cached responses reduce latency and RPC calls
- Optional `?fresh=true` query parameter to bypass cache

---

## Future Improvements

- Add rate limiting per IP
- Add API key authentication
- Multi-chain support (Polygon, Arbitrum, etc.)
- Metrics and analytics dashboard
- Configurable TTL per RPC method
- Fallback RPC providers

---

### Author - Prateek Savanur
