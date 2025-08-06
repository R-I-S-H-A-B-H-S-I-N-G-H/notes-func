require("dotenv").config();
const { Hono } = require("hono");
const { handle } = require("hono/aws-lambda");
const { doStuff } = require("./app/service/puppeterService");
const { isLocalEnv } = require("./app/utils/puppeteerUtil");

const app = new Hono();

app.get("/", async (c) => {
    const pageTitle = await doStuff();
    return c.json({ pageTitle });
});

exports.handler = handle(app);

if (isLocalEnv()) {
    const server = require("@hono/node-server");
    server.serve(app, (info) => {
        console.log(`🚀 Server running at http://localhost:${info.port}`);
    });
}
