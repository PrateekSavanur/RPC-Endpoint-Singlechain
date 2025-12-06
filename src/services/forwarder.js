const axios = require("axios");

async function forwardToNode(payload) {
  const { data } = await axios.post(process.env.ALCHEMY_URL, payload, {
    headers: { "Content-Type": "application/json" },
  });

  return data;
}

module.exports = forwardToNode;
