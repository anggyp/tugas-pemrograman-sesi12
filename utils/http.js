const axios = require('axios');

const client = axios.create({ timeout: 5000 });

// simple retry interceptor
client.interceptors.response.use(null, async (error) => {
  const config = error.config;
  if (!config) return Promise.reject(error);
  config.__retryCount = config.__retryCount || 0;
  if (config.__retryCount >= 2) return Promise.reject(error);
  config.__retryCount += 1;
  await new Promise((r) => setTimeout(r, 200 * config.__retryCount));
  return client(config);
});

module.exports = client;
