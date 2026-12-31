from fastapi.responses import StreamingResponse
from fastapi import FastAPI
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from main import agent,config
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    message: str


@app.post("/chat")
def chat(request: ChatRequest):

    def generate():
        for chunk, metadata in agent.stream(
            {"messages": [{"role": "user", "content": request.message}]},
            config=config,
            stream_mode="messages"
        ):
            if chunk.content:
                yield chunk.content

    return StreamingResponse(
        generate(),
        media_type="text/plain"
    )
