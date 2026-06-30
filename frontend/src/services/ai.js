const basePath = "http://localhost:4000/ai";

export const generateMockBookBrief = async (payload) => {
    const response = await fetch(`${basePath}/book-brief`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
    });

    if (!response.ok) {
        throw new Error("Unable to invoke mock AI flow.");
    }

    return response.json();
};

export const generateOpenAIBookBrief = async (payload) => {
    const response = await fetch(`${basePath}/book-brief/openai`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || "OpenAI route is not configured yet.");
    }

    return data;
};
