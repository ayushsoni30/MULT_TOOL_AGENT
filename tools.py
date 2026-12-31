from langchain_tavily import TavilySearch
from langchain_core.tools import tool
from newsapi import NewsApiClient
from dotenv import load_dotenv
from sympy import sympify
import requests
import os
load_dotenv()



tavily_tool = TavilySearch(
    max_results=5,
    topic="general",
   
)

@tool
def get_weather(city: str):
    """Get current weather information for a city."""

    geo_url = "https://geocoding-api.open-meteo.com/v1/search"

    geo_response = requests.get(
        geo_url,
        params={"name": city, "count": 1}
    )

    geo_data = geo_response.json()

    if not geo_data.get("results"):
        return "City not found"

    location = geo_data["results"][0]

    weather_url = "https://api.open-meteo.com/v1/forecast"

    weather_response = requests.get(
        weather_url,
        timeout=10,
        params={
            "latitude": location["latitude"],
            "longitude": location["longitude"],
            "current": "temperature_2m,relative_humidity_2m,wind_speed_10m"
        }
    )
    weather_data = weather_response.json()

    return {
    "city": location["name"],
    "temperature": weather_data["current"]["temperature_2m"],
    "humidity": weather_data["current"]["relative_humidity_2m"],
    "wind_speed": weather_data["current"]["wind_speed_10m"]
}

@tool
def get_news(query: str):
    """Get latest news about a topic."""

    newsapi = NewsApiClient(api_key=os.getenv("NEWS_API_KEY"))

    top_headlines = newsapi.get_top_headlines(
        q=query,
        language="en",
        country="us"
    )

    return top_headlines

@tool
def calculator(expression: str):
    """Solve mathematical expressions, equations, and simplify formulas."""
    try:
        return str(sympify(expression))
    except Exception:
        return "Unable to solve this expression."
@tool
def github_user(username: str):
    """Get public GitHub profile information of a user."""

    response = requests.get(
        f"https://api.github.com/users/{username}"
    )

    if response.status_code == 404:
        return "GitHub user not found"

    return response.json()