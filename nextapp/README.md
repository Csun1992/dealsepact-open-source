# CIM Assistant

This is the CIM Assistant Next project which contains both frontend and backend JS code.

It was started using [T3 Stack](https://create.t3.gg/) with `create-t3-app`.

# Get Started

0. Install node js. v20.17.0 works.
1. Install Docker and ensure daemon is running
2. Run DB initialization script ./start-database.sh
3. Run `npx prisma migrate dev`
4. Run `npx prisma generate`
5. Run `npm install`
6. Run `npm run dev`
7. Open http://localhost:3000/ in your browser

## Useful commands

### Run project in dev mode
npm run dev

### Format code
npm run format:write

**Check `package.json` to see all possible commands**

> **Note:** Always format your code before pushing

## Stack

- [Next.js](https://nextjs.org)
- [NextAuth.js](https://next-auth.js.org)
- [Prisma](https://prisma.io)
- [Tailwind CSS](https://tailwindcss.com)
- [tRPC](https://trpc.io)
- PostgresQL
- pgvector

## How do I deploy this?

We can follow t3 deployment guides for [Docker](https://create.t3.gg/en/deployment/docker) for more information.
