const puppeteer = require("puppeteer-core");
const chromium = require("@sparticuz/chromium");
const { getBrowserPath } = require("../utils/puppeteerUtil");
const { generateFeed } = require("./feedService");

async function getBrowser() {
    console.log("Launching browser...");
    const viewport = {
        deviceScaleFactor: 1,
        hasTouch: false,
        height: 1080,
        isLandscape: true,
        isMobile: false,
        width: 1920,
    };

    return puppeteer.launch({
        args: puppeteer.defaultArgs({ args: chromium.args, headless: "shell" }),
        defaultViewport: viewport,
        executablePath: await getBrowserPath(),
        headless: "shell",
    });
}

async function scrape(url, selector) {
    // browser setup is the same...
    const browser = await getBrowser();
    const page = await browser.newPage();

    try {
        console.log(`Navigating to ${url}...`);
        // Use networkidle0 to wait for dynamic content to load
        await page.goto(url, { waitUntil: "networkidle0" });

        console.log(`Waiting for selector to appear: "${selector}"`);
        // Explicitly wait for the element to be rendered on the page
        await page.waitForSelector(selector, { timeout: 10000 }); // Wait up to 10 seconds

        console.log(`Extracting text from selector: "${selector}"`);

        // Use .innerText for cleaner, more human-readable text
        const textContent = await page.evaluate((sel) => {
            const element = document.querySelector(sel);
            // Using innerText is often better for scraping visible text.
            return element ? element.innerText : null;
        }, selector);

        return textContent;
    } catch (error) {
        console.error(`An error occurred while scraping ${url}:`, error);
        return null; // Return null in case of an error
    } finally {
        console.log("Closing browser...");
        await browser.close();
    }
}

module.exports = { scrape };
