require("dotenv").config();
const { Hono } = require("hono");
const { handle } = require("hono/aws-lambda");
const { isLocalEnv } = require("./app/utils/puppeteerUtil");
const scraperRoute = require("./app/routes/scraperRoute");

const app = new Hono();

app.get("/", async (c) => {
    return c.json("hello world");
});

app.route("/scrape", scraperRoute);
exports.handler = handle(app);

if (isLocalEnv()) {
    const server = require("@hono/node-server");
    server.serve(app, (info) => {
        console.log(`🚀 Server running at http://localhost:${info.port}`);
    });
}
