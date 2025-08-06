require("dotenv").config();
const { Hono } = require("hono");
const { handle } = require("hono/aws-lambda");
const { scrape } = require("./app/service/puppeterService");
const { isLocalEnv } = require("./app/utils/puppeteerUtil");

const app = new Hono();

app.get("/", async (c) => {
    const url = "https://en.wikipedia.org/wiki/Tobey_Maguire";
    const selector = "body";

    const pageData = await scrape(url, selector);
    return c.json({ pageData: pageData });
});

exports.handler = handle(app);

if (isLocalEnv()) {
    const server = require("@hono/node-server");
    server.serve(app, (info) => {
        console.log(`🚀 Server running at http://localhost:${info.port}`);
    });
}
