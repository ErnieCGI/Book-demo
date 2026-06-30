const fs = require("node:fs/promises");
const path = require("node:path");

const promptsDir = path.resolve(__dirname, "..", "..", "building-with-ai", "prompts");
const schemasDir = path.resolve(__dirname, "..", "..", "building-with-ai", "schemas");

function getOpenAIKey() {
  return process.env.OPENAI_API_KEY || "YOUR_OPENAI_API_KEY_HERE";
}

async function loadPrompt(fileName) {
  return fs.readFile(path.join(promptsDir, fileName), "utf8");
}

async function loadSchema(fileName) {
  const raw = await fs.readFile(path.join(schemasDir, fileName), "utf8");
  return JSON.parse(raw);
}

async function buildOpenAIBookBriefInvocation(payload) {
  const systemPrompt = await loadPrompt("book-brief.system.md");
  const schema = await loadSchema("book-brief.schema.json");
  const userPrompt = JSON.stringify({
    task: payload.task ?? "Create a concise UI-ready brief for a new reader.",
    book: payload.book ?? {}
  }, null, 2);

  return {
    provider: "openai",
    model: "gpt-4.1-mini",
    temperature: 0.2,
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "book_brief",
        schema
      }
    },
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt }
    ]
  };
}

async function runOpenAIBookBrief(payload) {
  const invocation = await buildOpenAIBookBriefInvocation(payload);
  const openAIKey = getOpenAIKey();
  const openAIRequest = {
    model: "gpt-4.1-mini",
    messages: invocation.messages,
    response_format: invocation.response_format,
    temperature: invocation.temperature
  };

  if (openAIKey === "YOUR_OPENAI_API_KEY_HERE") {
    return {
      mode: "openai",
      configured: false,
      explanation: {
        route: "POST /ai/book-brief/openai",
        apiKeySource: "process.env.OPENAI_API_KEY || placeholder",
        summary: "This route is wired for OpenAI, but it is still using the placeholder API key."
      },
      invocation: openAIRequest,
      error: "Replace YOUR_OPENAI_API_KEY_HERE with a real OpenAI API key before invoking this route."
    };
  }

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${openAIKey}`
    },
    body: JSON.stringify(openAIRequest)
  });

  const responseBody = await response.json();

  if (!response.ok) {
    return {
      mode: "openai",
      configured: true,
      explanation: {
        route: "POST /ai/book-brief/openai",
        apiKeySource: "process.env.OPENAI_API_KEY || placeholder",
        summary: "The request reached the OpenAI route, but the provider returned an error."
      },
      invocation: openAIRequest,
      providerError: responseBody
    };
  }

  let parsedResult = null;
  try {
    parsedResult = JSON.parse(responseBody.choices?.[0]?.message?.content ?? "{}");
  } catch (error) {
    parsedResult = {
      rawContent: responseBody.choices?.[0]?.message?.content ?? "",
      needsReview: true
    };
  }

  return {
    mode: "openai",
    configured: true,
    explanation: {
      route: "POST /ai/book-brief/openai",
      apiKeySource: "process.env.OPENAI_API_KEY || placeholder",
      summary: "The backend loaded the markdown prompt, called OpenAI, and returned the parsed provider response."
    },
    invocation: openAIRequest,
    result: parsedResult,
    providerResponse: responseBody
  };
}

module.exports = {
  buildOpenAIBookBriefInvocation,
  runOpenAIBookBrief
};
