const { Hono } = require("hono");
const { handle } = require("hono/aws-lambda");
const { doStuff } = require("./app/service/puppeterService");

const app = new Hono();

app.get("/", async (c) => {
    const pageTitle = await doStuff();
    return c.json({ pageTitle });
});

exports.handler = handle(app);
