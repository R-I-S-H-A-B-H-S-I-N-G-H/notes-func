const { Hono } = require("hono");
const { handle } = require("hono/aws-lambda");
const { doStuff } = require("./app/service/puppeterService");
require("dotenv").config();

const app = new Hono();

app.get("/", async (c) => {
    const pageTitle = await doStuff();
    return c.json({ pageTitle });
});

exports.handler = handle(app);

if (true) {
    const server = require("@hono/node-server");
    server.serve(app, (info) => {
        console.log(`🚀 Server running at http://localhost:${info.port}`);
    });
}