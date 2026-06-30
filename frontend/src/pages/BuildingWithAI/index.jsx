import { useState } from "react";
import { Alert, Badge, Button, Card, Col, ListGroup, Row, Spinner } from "react-bootstrap";
import bookBriefRequest from "../../../../building-with-ai/examples/book-brief.request.json";
import bookBriefResponse from "../../../../building-with-ai/examples/book-brief.response.json";
import systemPromptDoc from "../../../../building-with-ai/prompts/book-brief.system.md?raw";
import { generateMockBookBrief, generateOpenAIBookBrief } from "../../services/ai.js";

const simpleFlow = [
    {
        title: "1. Pick a book",
        text: "The app takes one book record with a short description."
    },
    {
        title: "2. Call one AI route",
        text: "The frontend sends that book to one backend AI route."
    },
    {
        title: "3. Show the brief",
        text: "The backend returns a short AI-generated brief for the UI."
    }
];

const apiCallExample = `POST /ai/book-brief

body: {
  "book": {
    "title": "The House in the Cerulean Sea",
    "author": "TJ Klune",
    "description": "A caseworker visits an orphanage for magical children..."
  }
}`;

export default function BuildingWithAI() {
    const [mockResult, setMockResult] = useState(null);
    const [openAIResult, setOpenAIResult] = useState(null);
    const [isRunning, setIsRunning] = useState(false);
    const [isRunningOpenAI, setIsRunningOpenAI] = useState(false);
    const [error, setError] = useState("");
    const [openAIError, setOpenAIError] = useState("");

    const runMockFlow = async () => {
        setIsRunning(true);
        setError("");

        try {
            const response = await generateMockBookBrief(bookBriefRequest);
            setMockResult(response);
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setIsRunning(false);
        }
    };

    const runOpenAIFlow = async () => {
        setIsRunningOpenAI(true);
        setOpenAIError("");

        try {
            const response = await generateOpenAIBookBrief(bookBriefRequest);
            setOpenAIResult(response);
        } catch (requestError) {
            setOpenAIResult(null);
            setOpenAIError(requestError.message);
        } finally {
            setIsRunningOpenAI(false);
        }
    };

    const brief = openAIResult?.result ?? mockResult?.result ?? bookBriefResponse;

    return (
        <div className="py-4">
            <Row className="g-4">
                <Col lg={12}>
                    <Card className="shadow-sm">
                        <Card.Body>
                            <Badge bg="warning" text="dark" className="mb-3">Simple Demo</Badge>
                            <Card.Title as="h1">One AI Feature for This App</Card.Title>
                            <Card.Text>
                                This demo uses one AI feature that fits a small dataset: generate a short brief for one book.
                            </Card.Text>
                            <Card.Text className="mb-0">
                                The frontend sends one book to one backend AI route, the backend loads one markdown prompt,
                                and the mock response comes back as a short summary for the UI.
                            </Card.Text>
                            <Card.Text className="mt-2 mb-0 text-muted">
                                Click the button a few times to cycle through three different mock AI responses.
                            </Card.Text>
                            <div className="mt-3">
                                <Button onClick={runMockFlow} disabled={isRunning} className="me-2">
                                    {isRunning ? (
                                        <>
                                            <Spinner size="sm" className="me-2" />
                                            Running mock flow...
                                        </>
                                    ) : "Generate Mock Book Brief"}
                                </Button>
                                <Button variant="outline-dark" onClick={runOpenAIFlow} disabled={isRunningOpenAI}>
                                    {isRunningOpenAI ? (
                                        <>
                                            <Spinner size="sm" className="me-2" />
                                            Calling OpenAI route...
                                        </>
                                    ) : "Try OpenAI Route"}
                                </Button>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            <Row className="g-4 mt-1">
                {simpleFlow.map((step) => (
                    <Col lg={4} key={step.title}>
                        <Card className="shadow-sm h-100">
                            <Card.Body>
                                <Card.Title as="h2" className="h5">{step.title}</Card.Title>
                                <Card.Text>{step.text}</Card.Text>
                            </Card.Body>
                        </Card>
                    </Col>
                ))}
            </Row>

            <Row className="g-4 mt-1">
                <Col lg={6}>
                    <Card className="shadow-sm h-100">
                        <Card.Body>
                            <Card.Title as="h2">Markdown Prompt File</Card.Title>
                            <Card.Text>
                                This is the one prompt file the backend uses for the feature.
                            </Card.Text>
                            <pre className="bg-dark text-light p-3 rounded small mb-0" style={{ whiteSpace: "pre-wrap" }}>
                                {systemPromptDoc}
                            </pre>
                        </Card.Body>
                    </Card>
                </Col>
                <Col lg={6}>
                    <Card className="shadow-sm h-100">
                        <Card.Body>
                            <Card.Title as="h2">Simple API Call</Card.Title>
                            <Card.Text>
                                The frontend sends one book record to one backend route.
                            </Card.Text>
                            <pre className="bg-light border p-3 rounded small mb-0" style={{ whiteSpace: "pre-wrap" }}>
                                {apiCallExample}
                            </pre>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            <Row className="g-4 mt-1">
                <Col lg={6}>
                    <Card className="shadow-sm h-100">
                        <Card.Body>
                            <Card.Title as="h2">Book Sent to the Backend</Card.Title>
                            <pre className="bg-light border p-3 rounded small mb-0" style={{ whiteSpace: "pre-wrap" }}>
                                {JSON.stringify(bookBriefRequest, null, 2)}
                            </pre>
                        </Card.Body>
                    </Card>
                </Col>
                <Col lg={6}>
                    <Card className="shadow-sm h-100">
                        <Card.Body>
                            <Card.Title as="h2">How It Comes Together</Card.Title>
                            <ListGroup className="mb-3">
                                <ListGroup.Item>1. The frontend calls <code>POST /ai/book-brief</code>.</ListGroup.Item>
                                <ListGroup.Item>2. The backend loads <code>building-with-ai/prompts/book-brief.system.md</code>.</ListGroup.Item>
                                <ListGroup.Item>3. The backend combines that prompt with the selected book.</ListGroup.Item>
                                <ListGroup.Item>4. In a real app, that payload would go to an AI provider with an API key.</ListGroup.Item>
                                <ListGroup.Item>5. In this demo, the backend cycles through three mock AI briefs.</ListGroup.Item>
                            </ListGroup>
                            {error ? <Alert variant="danger">{error}</Alert> : null}
                            {mockResult ? (
                                <Alert variant="success" className="mb-0">
                                    Mock AI route invoked successfully. Showing variation {mockResult.mockVariant}.
                                </Alert>
                            ) : null}
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            <Row className="g-4 mt-1">
                <Col lg={12}>
                    <Card className="shadow-sm">
                        <Card.Body>
                            <Card.Title as="h2">OpenAI Route Example</Card.Title>
                            <Card.Text>
                                This second route shows what the real provider integration would look like. Right now it uses a placeholder API key value on purpose.
                            </Card.Text>
                            {openAIError ? <Alert variant="warning">{openAIError}</Alert> : null}
                            {openAIResult ? (
                                <Alert variant="success">
                                    OpenAI route returned a response using the configured API key.
                                </Alert>
                            ) : null}
                            <pre className="bg-light border p-3 rounded small mb-0" style={{ whiteSpace: "pre-wrap" }}>
                                {JSON.stringify(openAIResult?.invocation ?? {
                                    model: "gpt-4.1-mini",
                                    apiKey: "YOUR_OPENAI_API_KEY_HERE",
                                    route: "POST /ai/book-brief/openai"
                                }, null, 2)}
                            </pre>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            <Row className="g-4 mt-1">
                <Col lg={12}>
                    <Card className="shadow-sm">
                        <Card.Body>
                            <Card.Title as="h2">AI Brief Shown in the UI</Card.Title>
                            {openAIResult ? (
                                <Badge bg="dark" className="mb-3 me-2">
                                    OpenAI result
                                </Badge>
                            ) : null}
                            {mockResult && !openAIResult ? (
                                <Badge bg="secondary" className="mb-3">
                                    Mock variation {mockResult.mockVariant}
                                </Badge>
                            ) : null}
                            <p><strong>Title:</strong> {brief.title}</p>
                            <p><strong>Audience:</strong> {brief.audience}</p>
                            <p><strong>Tone:</strong> {brief.tone}</p>
                            <p><strong>Themes:</strong> {brief.themes.join(", ")}</p>
                            <p><strong>Summary:</strong> {brief.summary}</p>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </div>
    );
}
