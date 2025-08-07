require("dotenv").config();
const mongoose = require("mongoose");
const { Hono } = require("hono");
const { handle } = require("hono/aws-lambda");
const { isLocalEnv } = require("./app/utils/puppeteerUtil");
const scraperRoute = require("./app/routes/scraperRoute");
const noteRoute = require("./app/routes/noteRouter");

const app = new Hono();
const database =
    "mongodb+srv://test:test@cluster0.vpid4.mongodb.net/open-slack-qa?retryWrites=true&w=majority&appName=Cluster0";

let isConnected = false;

async function connectToDatabase() {
    if (isConnected) return;

    try {
        await mongoose.connect(database, {
            serverSelectionTimeoutMS: 5000, // fail fast on cold starts
        });
        isConnected = true;
        console.log("✅ DB connected");
    } catch (err) {
        console.error("❌ DB connection error:", err);
        throw err;
    }
}

app.use("*", async (c, next) => {
    await connectToDatabase();
    return next();
});

app.get("/", async (c) => {
    return c.json("hello world");
});

app.route("/scrape", scraperRoute);
app.route("/:id/note", noteRoute);
exports.handler = handle(app);

if (isLocalEnv()) {
    const server = require("@hono/node-server");
    server.serve(app, (info) => {
        console.log(`🚀 Server running at http://localhost:${info.port}`);
    });
}
