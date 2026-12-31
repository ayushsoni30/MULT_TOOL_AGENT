from tools import tavily_tool,get_weather,calculator,get_news,github_user
from langchain.agents import create_agent
from langchain_groq import ChatGroq
from dotenv import load_dotenv
from langgraph.checkpoint.memory import InMemorySaver

load_dotenv()

LLM=ChatGroq(
    model="openai/gpt-oss-120b",
    temperature=0.7
)
config = {"configurable": {"thread_id": "1"}}
agent=create_agent(
    model=LLM,
    tools=[tavily_tool,
           get_weather,
           get_news,
           calculator,
           github_user],
             checkpointer=InMemorySaver()
)



