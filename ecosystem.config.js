/**
 * PM2 Ecosystem Configuration
 * Runs 3 Next.js app instances simulating distributed cloud nodes
 *
 * Usage:
 *   npm run build
 *   npm run pm2:start
 *   npm run pm2:logs
 */

module.exports = {
  apps: [
    {
      name: "ha-app1",
      script: "node_modules/next/dist/bin/next",
      args: "start -p 3001",
      cwd: __dirname,
      instances: 1,
      exec_mode: "fork",
      env: {
        NODE_ENV: "production",
        PORT: 3001,
        INSTANCE_NAME: "app1",
      },
      max_memory_restart: "500M",
      error_file: "./logs/app1-error.log",
      out_file: "./logs/app1-out.log",
      merge_logs: true,
      time: true,
    },
    {
      name: "ha-app2",
      script: "node_modules/next/dist/bin/next",
      args: "start -p 3002",
      cwd: __dirname,
      instances: 1,
      exec_mode: "fork",
      env: {
        NODE_ENV: "production",
        PORT: 3002,
        INSTANCE_NAME: "app2",
      },
      max_memory_restart: "500M",
      error_file: "./logs/app2-error.log",
      out_file: "./logs/app2-out.log",
      merge_logs: true,
      time: true,
    },
    {
      name: "ha-app3",
      script: "node_modules/next/dist/bin/next",
      args: "start -p 3003",
      cwd: __dirname,
      instances: 1,
      exec_mode: "fork",
      env: {
        NODE_ENV: "production",
        PORT: 3003,
        INSTANCE_NAME: "app3",
      },
      max_memory_restart: "500M",
      error_file: "./logs/app3-error.log",
      out_file: "./logs/app3-out.log",
      merge_logs: true,
      time: true,
    },
  ],
};
