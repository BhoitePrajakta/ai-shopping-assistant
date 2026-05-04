"""Cart suggestion route."""

from fastapi import APIRouter
from pydantic import BaseModel
from langchain_openai import AzureChatOpenAI
from langchain_core.prompts import ChatPromptTemplate

from app.config import settings
from app.sample_data import SAMPLE_PRODUCTS

router = APIRouter()


class CartItem(BaseModel):
    product_id: int
    name: str
    price: float
    quantity: int


class CartSuggestRequest(BaseModel):
    items: list[CartItem]


@router.post("/suggest")
async def suggest_for_cart(request: CartSuggestRequest):
    """Get AI suggestions for complementary products."""
    cart_summary = ", ".join([f"{item.name} (${item.price})" for item in request.items])
    available_products = "\n".join([f"- {p['name']} (${p['price']}) - {p['category']}" for p in SAMPLE_PRODUCTS])

    llm = AzureChatOpenAI(
        azure_endpoint=settings.AZURE_OPENAI_API_BASE,
        azure_deployment=settings.AZURE_OPENAI_DEPLOYMENT_NAME,
        api_version=settings.AZURE_OPENAI_API_VERSION,
        api_key=settings.AZURE_OPENAI_API_KEY,
        temperature=0.7,
    )

    prompt = ChatPromptTemplate.from_messages([
        ("system", "You are a shopping assistant. Based on the cart contents, suggest 3 complementary products from the available catalog. Explain why each suggestion pairs well."),
        ("human", "Cart: {cart}\n\nAvailable products:\n{products}"),
    ])

    chain = prompt | llm
    result = await chain.ainvoke({"cart": cart_summary, "products": available_products})

    return {"suggestions": result.content, "cart_total": sum(i.price * i.quantity for i in request.items)}
