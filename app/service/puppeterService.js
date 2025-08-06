const puppeteer = require("puppeteer-core");
const chromium = require("@sparticuz/chromium");
const { getBrowserPath } = require("../utils/puppeteerUtil");
const { generateFeed } = require("./feedService");

function buildJsonTree(element) {
    if (!element) return null;

    const obj = {
        tagName: element.tagName.toLowerCase(),
        attributes: {},
        // ✨ NEW: Add the aggregated text content of the element and all its children.
        textContent: element.textContent.trim(),
        children: [],
    };

    // Capture all attributes
    for (const attr of element.attributes) {
        obj.attributes[attr.name] = attr.value;
    }

    // Recursively process child nodes to maintain the detailed structure
    for (const child of element.childNodes) {
        if (child.nodeType === Node.ELEMENT_NODE) {
            obj.children.push(buildJsonTree(child));
        } else if (child.nodeType === Node.TEXT_NODE) {
            const text = child.textContent.trim();
            if (text) {
                // We still keep the specific text node for an accurate tree
                obj.children.push({ tagName: "text", content: text });
            }
        }
    }

    return obj;
}

async function scrape(url, selector) {
    console.log("Launching browser...");
    const viewport = {
        deviceScaleFactor: 1,
        hasTouch: false,
        height: 1080,
        isLandscape: true,
        isMobile: false,
        width: 1920,
    };

    const browser = await puppeteer.launch({
        args: puppeteer.defaultArgs({ args: chromium.args, headless: "shell" }),
        defaultViewport: viewport,
        executablePath: await getBrowserPath(),
        headless: "shell",
    });

    const page = await browser.newPage();

    try {
        console.log(`Navigating to ${url}...`);
        await page.goto(url, { waitUntil: "domcontentloaded" });

        console.log(
            `Parsing the DOM tree starting from selector: "${selector}"`
        );

        // page.evaluate() runs code within the browser page
        const domTree = await page.evaluate(
            (sel, parserFuncStr) => {
                // Because we can't pass a function directly into evaluate,
                // we pass it as a string and reconstruct it here.
                const buildJsonTree = new Function(`return ${parserFuncStr}`)();

                const rootElement = document.querySelector(sel);
                if (!rootElement) {
                    return null; // Return null if the selector doesn't find anything
                }

                return buildJsonTree(rootElement);
            },
            selector,
            buildJsonTree.toString()
        ); // Pass selector and the function's code

        return domTree;
    } catch (error) {
        console.error("An error occurred during parsing:", error);
        return null;
    } finally {
        console.log("Closing browser...");
        await browser.close();
    }
}

// // --- Example Usage ---
// const targetUrl = "https://example.com";
// const rootSelector = "body"; // Start parsing from the <body> tag

// recursiveParser(targetUrl, rootSelector).then((tree) => {
//     if (tree) {
//         // Use JSON.stringify for a nicely formatted output in the console
//         console.log(JSON.stringify(tree, null, 2));
//     } else {
//         console.log(
//             `Could not find the element with selector "${rootSelector}" on the page.`
//         );
//     }
// });

module.exports = { scrape };
