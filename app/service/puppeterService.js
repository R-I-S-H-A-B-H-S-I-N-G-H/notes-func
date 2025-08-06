let puppeteer = require("puppeteer-core");
const chromium = require("@sparticuz/chromium");
const { getBrowserPath } = require("../utils/puppeteerUtil");

exports.doStuff = async () => {
    console.log("do Suff");

    const viewport = {
        deviceScaleFactor: 1,
        hasTouch: false,
        height: 1080,
        isLandscape: true,
        isMobile: false,
        width: 1920,
    };

    browser = await puppeteer.launch({
        args: puppeteer.defaultArgs({ args: chromium.args, headless: "shell" }),
        defaultViewport: viewport,
        executablePath: await getBrowserPath(),
        headless: "shell",
    });

    const page = await browser.newPage();
    await page.goto("https://example.com", {
        waitUntil: "load",
        timeout: 15000,
    });
    const pageTitle = await page.title();
    await browser.close();
    return { pageTitle };
};
