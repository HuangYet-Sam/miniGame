module.exports = {
  apps: [
    {
      name: "minigame",
      script: "node_modules/next/dist/bin/next",
      args: "start",
      cwd: "/home/hsxy/MiniGame",
      env: {
        NODE_ENV: "production",
        PORT: 3000
      },
      instances: "max",
      exec_mode: "cluster",
      watch: false,
      merge_logs: true,
      log_date_format: "YYYY-MM-DD HH:mm:ss",
      error_file: "/var/log/pm2/minigame-error.log",
      out_file: "/var/log/pm2/minigame-out.log"
    }
  ]
}; 