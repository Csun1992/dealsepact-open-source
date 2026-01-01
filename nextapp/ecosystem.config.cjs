module.exports = {
  apps: [
    {
      name: "nextjs",
      script: "npm",
      args: "run dev",
    },
    {
      name: "pgboss-worker",
      script: "sh",
      args: "-c 'npm run script pg-boss/job-runner'",
      instances: 2,
      watch: ["./src"],
      ignore_watch: ["node_modules"],
      watch_delay: 1000,
    },
  ],
};
