# Cloudpath

A small cloud computing study checklist built with React Native for Web and Vite, with a to-do list that uses the FastAPI to-do project as its backend.

`server.js` serves the built site and forwards `/api/*` to FastAPI, so the browser only talks to one address and FastAPI needs no CORS setup.

## Environment variables

| Name | Purpose |
| --- | --- |
| `API_URL` | Address of the FastAPI backend, e.g. `https://my-vm.westus3.cloudapp.azure.com` |

The JWT secret and database settings belong in the `.env` file on the VM that runs FastAPI. Do not add them here.

## Run locally

Use Node.js 22.12+ and start the FastAPI backend first.

```sh
npm install
cp .env.example .env
npm run dev
```

To run it the way Azure does: `npm run build && npm start`.

## Deploy to Azure App Service

1. Under **Settings > Environment variables**, add `API_URL`.
2. Under **Settings > Configuration**, set the startup command to `npm start`.
3. Push to `main`. GitHub Actions builds and deploys.
