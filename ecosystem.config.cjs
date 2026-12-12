
module.exports = {
  apps: [
    {
      name: "news-portal",

      cwd: "/home/nazmul/var/www/news/news-portal",

      script: "./node_modules/next/dist/bin/next",

      args: "start --hostname 127.0.0.1 --port 3001",

      interpreter: process.execPath,

      instances: 1,

      exec_mode: "fork",

      autorestart: true,

      watch: false,

      max_memory_restart: "750M",

      max_restarts: 10,

      min_uptime: "10s",

      restart_delay: 3000,

      kill_timeout: 10000,

      time: true,

      env: {
        NODE_ENV: "production",
        PORT: "3001",
      },

      env_production: {
        NODE_ENV: "production",
        PORT: "3001",
      },
    },
  ],
};
