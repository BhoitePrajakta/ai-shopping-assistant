"""Recommendations route."""

from fastapi import APIRouter
from langchain_openai import AzureChatOpenAI
from langchain_core.prompts import ChatPromptTemplate

from app.config import settings
from app.sample_data import SAMPLE_PRODUCTS

router = APIRouter()


@router.get("/")
async def get_recommendations(preference: str = "general"):
    """Get AI-powered product recommendations."""
    llm = AzureChatOpenAI(
        azure_endpoint=settings.AZURE_OPENAI_API_BASE,
        azure_deployment=settings.AZURE_OPENAI_DEPLOYMENT_NAME,
        api_version=settings.AZURE_OPENAI_API_VERSION,
        api_key=settings.AZURE_OPENAI_API_KEY,
        temperature=0.7,
    )

    product_list = "\n".join([f"- {p['name']} (${p['price']}) - {p['category']}" for p in SAMPLE_PRODUCTS])

    prompt = ChatPromptTemplate.from_messages([
        ("system", "You are a shopping recommendation engine. From the available products, recommend the top 5 based on the user's preference. Return a brief explanation for each."),
        ("human", "Products:\n{products}\n\nUser preference: {preference}"),
    ])

    chain = prompt | llm
    result = await chain.ainvoke({"products": product_list, "preference": preference})

    return {"preference": preference, "recommendations": result.content}
