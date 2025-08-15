const { scrape } = require("./puppeterService");
const { StateGraph, END, START } = require("@langchain/langgraph");
const { ChatGoogleGenerativeAI } = require("@langchain/google-genai");

const model = new ChatGoogleGenerativeAI({
    model: "gemini-2.0-flash",
    apiKey:
        process.env.GOOGLE_GENAI_API_KEY,
});


const tools = [
    {
        name: "ScrapeURL",
        description: "Fetch main content from a webpage given a URL.",
        func: async (url) => {
            const content = await scrape(url, "body");
            return { url, content, type: "webpage" };
        },
    },
    {
        name: "GetMetadata",
        description: "Fetch the title and description meta tags from a URL.",
        func: async (url) => {
            const page = await scrape(url, "head");
            return {
                url,
                title: page.querySelector("title")?.textContent || "",
                description:
                    page.querySelector('meta[name="description"]')?.content ||
                    "",
                type: "metadata",
            };
        },
    },
    {
        name: "ImageLLM",
        description:
            "Summarize or describe the content of an image URL using LLM.",
        func: async (url, model) => {
            const prompt = `Describe or summarize the content of this image: ${url}`;
            const response = await model.invoke(prompt);
            return { url, content: response.content, type: "image" };
        },
    },
];

function isImageUrl(url) {
    return /\.(png|jpg|jpeg|gif|webp|bmp|svg)$/.test(url.toLowerCase());
}

async function llmAgentNode(state) {
    const { inputText, extractedUrls } = state;

    const prompt = `
        You are an intelligent agent. Tools available:
        - ScrapeURL: Fetch webpage content.
        - GetMetadata: Fetch page title/description.
        - ImageLLM: Summarize image content.

        Input text: "${inputText}"
        URLs: ${extractedUrls.join(", ")}

        Task: For each URL, decide which tool(s) to use and output JSON:
        {
        "tool_calls": [
            {"tool": "ScrapeURL", "input": "..."},
            {"tool": "GetMetadata", "input": "..."},
            {"tool": "ImageLLM", "input": "..."}
        ],
        "summary_instructions": "Instructions for summarizing content after tools are called."
        }
`;

    let toolCalls;
    try {
        const llmResponse = await model.invoke(prompt);
        toolCalls = JSON.parse(llmResponse.content).tool_calls;
    } catch (err) {
        console.error(
            "LLM failed or JSON parse failed. Using fallback type detection."
        );
        // Fallback: regex for obvious image URLs
        toolCalls = extractedUrls.map((url) => ({
            tool: isImageUrl(url) ? "ImageLLM" : "ScrapeURL",
            input: url,
        }));
    }

    // Execute tools
    const toolResults = await Promise.all(
        toolCalls.map(async (call) => {
            const tool = tools.find((t) => t.name === call.tool);
            if (!tool) return { tool: call.tool, error: "Tool not found" };
            return call.tool === "ImageLLM"
                ? await tool.func(call.input, model)
                : await tool.func(call.input);
        })
    );

    return {
        urlInformation: toolResults,
        summaryInstructions: toolCalls.summary_instructions || "",
    };
}

async function generateFinalInsights(state) {
    const { inputText, urlInformation, summaryInstructions } = state;

    const urlInfoText = urlInformation.length
        ? `\n\nAdditional info from URLs:\n- ${urlInformation
              .map((info) => JSON.stringify(info))
              .join("\n- ")}`
        : "\n\nNo URL info available.";

    const prompt = `
        Analyze the raw data and provide a indepth details of all the things: ${summaryInstructions}

        Original text:
        "${inputText}"

        ${urlInfoText}
`;
    
    const response = await model.invoke(prompt);
    return { finalSummary: response.content };
}

const graphState = {
    inputText: { value: (x, y) => y, default: () => "" },
    extractedUrls: { value: (x, y) => y, default: () => [] },
    urlInformation: { value: (x, y) => x.concat(y), default: () => [] },
    finalSummary: { value: (x, y) => y, default: () => "" },
};

// Node 1: Extract URLs
async function extractUrlsNode(state) {
    const urlSet = await extractUrls(state.inputText);
    const res =  { extractedUrls: Array.from(urlSet) };
    return res;
}

async function extractUrls(text) {
    const getUrls = (await import("get-urls")).default;
    const urls = getUrls(text);
    return urls
}

function initGraph() {
    const workflow = new StateGraph({ channels: graphState });

    workflow.addNode("extract_urls", extractUrlsNode);
    workflow.addNode("agent_node", llmAgentNode);
    workflow.addNode("generate_insights", generateFinalInsights);

    workflow.addEdge(START, "extract_urls");
    workflow.addEdge("extract_urls", "agent_node");
    workflow.addEdge("agent_node", "generate_insights");
    workflow.addEdge("generate_insights", END);

    return workflow.compile();
}

const app = initGraph();

// Build graph
async function generateInsights(inputText = "") {

    const inputs = {
        inputText: inputText
    };
    const finalState = await app.invoke(inputs);
    console.log(finalState.finalSummary);
    
    return finalState.finalSummary;
}

module.exports = {
    tools,
    llmAgentNode,
    generateFinalSummaryNode: generateFinalInsights,
    generateInsights,
};
