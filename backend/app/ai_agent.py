"""AI Shopping Agent using LangChain for conversational shopping."""

from langchain_openai import AzureChatOpenAI
from langchain_core.messages import HumanMessage, AIMessage, SystemMessage
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder

from app.config import settings
from app.sample_data import search_products, SAMPLE_PRODUCTS


SYSTEM_PROMPT = """You are an intelligent AI Shopping Assistant. Your role is to help users find products, 
provide personalized recommendations, compare prices, and assist with their shopping experience.

Available Products in our store:
{product_context}

When responding:
- Be helpful, concise, and friendly
- Suggest relevant products from our catalog based on user preferences
- Provide price comparisons when asked
- Ask clarifying questions if the user's request is ambiguous
- Format product recommendations clearly with name, price, and key features
- If a user asks about a product not in our catalog, let them know and suggest similar alternatives"""


class ShoppingAgent:
    """AI-powered shopping assistant agent."""

    def __init__(self):
        self.llm = AzureChatOpenAI(
            azure_endpoint=settings.AZURE_OPENAI_API_BASE,
            azure_deployment=settings.AZURE_OPENAI_DEPLOYMENT_NAME,
            api_version=settings.AZURE_OPENAI_API_VERSION,
            api_key=settings.AZURE_OPENAI_API_KEY,
            temperature=0.7,
        )

    async def chat(self, messages: list[dict], query: str = "") -> str:
        """Process a chat message and return AI response."""
        # Search for relevant products based on query
        relevant_products = search_products(query) if query else SAMPLE_PRODUCTS[:5]
        product_context = "\n".join(
            [f"- {p['name']} | ${p['price']} | {p['category']} | {p['description'][:80]}" for p in relevant_products]
        )

        prompt = ChatPromptTemplate.from_messages([
            ("system", SYSTEM_PROMPT),
            MessagesPlaceholder(variable_name="history"),
            ("human", "{input}"),
        ])

        chain = prompt | self.llm

        # Convert messages to LangChain format
        history = []
        for msg in messages[:-1]:
            if msg["role"] == "user":
                history.append(HumanMessage(content=msg["content"]))
            elif msg["role"] == "assistant":
                history.append(AIMessage(content=msg["content"]))

        last_message = messages[-1]["content"] if messages else query

        result = await chain.ainvoke({
            "product_context": product_context,
            "history": history,
            "input": last_message,
        })

        return result.content
