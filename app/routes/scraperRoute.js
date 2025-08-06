const { Hono } = require("hono");
const { scrape } = require("../service/puppeterService");

const scraperRoute = new Hono();
module.exports= scraperRoute;

scraperRoute.get("/", async (c) => {
    const url = c.req.query("url");
    const selector = "body";

    const pageData = await scrape(url, selector);
    return c.json({ pageData: pageData });
});
