module.exports = {
  apps: [
    {
      name: "nextjs-app",
      script: "server.js",
      instances: "1",
      exec_mode: "cluster",
      env: {
        NODE_ENV: "production",
        PORT: 3020,
        HOSTNAME: "0.0.0.0",
      },
    },
  ],
};
