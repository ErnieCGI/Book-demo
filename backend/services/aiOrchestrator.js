const fs = require("node:fs/promises");
const path = require("node:path");

const promptsDir = path.resolve(__dirname, "..", "..", "building-with-ai", "prompts");
const schemasDir = path.resolve(__dirname, "..", "..", "building-with-ai", "schemas");
const examplesDir = path.resolve(__dirname, "..", "..", "building-with-ai", "examples");
let nextMockIndex = 0;

async function loadPrompt(fileName) {
  return fs.readFile(path.join(promptsDir, fileName), "utf8");
}

async function loadSchema(fileName) {
  const raw = await fs.readFile(path.join(schemasDir, fileName), "utf8");
  return JSON.parse(raw);
}

async function loadExample(fileName) {
  const raw = await fs.readFile(path.join(examplesDir, fileName), "utf8");
  return JSON.parse(raw);
}

async function loadNextMockResponse() {
  const mockFiles = [
    "book-brief.response.json",
    "book-brief.response-2.json",
    "book-brief.response-3.json"
  ];
  const selectedIndex = nextMockIndex;
  nextMockIndex = (nextMockIndex + 1) % mockFiles.length;
  const selectedFile = mockFiles[selectedIndex];
  const mockResponse = await loadExample(selectedFile);

  return {
    mockFile: selectedFile,
    mockNumber: selectedIndex + 1,
    mockResponse
  };
}

async function buildBookBriefInvocation(payload) {
  const systemPrompt = await loadPrompt("book-brief.system.md");
  const schema = await loadSchema("book-brief.schema.json");
  const userPrompt = JSON.stringify({
    task: payload.task ?? "Create a concise UI-ready brief for a new reader.",
    book: payload.book ?? {}
  }, null, 2);

  return {
    provider: "mock",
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

function validateMockResponse(result) {
  if (!result || typeof result.title !== "string") {
    return { valid: false, reason: "Missing title." };
  }

  if (!Array.isArray(result.themes)) {
    return { valid: false, reason: "Themes must be an array." };
  }

  return { valid: true };
}

async function runMockBookBrief(payload) {
  const invocation = await buildBookBriefInvocation(payload);
  const { mockFile, mockNumber, mockResponse } = await loadNextMockResponse();
  const validation = validateMockResponse(mockResponse);

  return {
    mode: "mock",
    mockVariant: mockNumber,
    explanation: {
      promptFile: "building-with-ai/prompts/book-brief.system.md",
      route: "POST /ai/book-brief",
      mockFile,
      summary: "The backend loaded one markdown prompt, assembled one AI request payload, and rotated through three mock book briefs."
    },
    invocation,
    validation,
    result: mockResponse
  };
}

module.exports = {
  buildBookBriefInvocation,
  runMockBookBrief
};
