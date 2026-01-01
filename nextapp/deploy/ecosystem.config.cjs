module.exports = {
  apps: [
    {
      name: "nextjs",
      script: "npm",
      args: "run start",
    },
    {
      name: "pgboss-worker",
      script: "sh",
      args: "-c 'npm run script pg-boss/job-runner'",
      instances: 2,
    },
  ],
};
