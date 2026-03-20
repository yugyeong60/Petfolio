from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_env: str = "local"

    gms_api_key: str = ""
    gms_chat_url: str = "https://gms.ssafy.io/gmsapi/api.openai.com/v1/chat/completions"
    gms_embedding_url: str = "https://gms.ssafy.io/gmsapi/api.openai.com/v1/embeddings"

    chat_model: str = "gpt-4o-mini"
    embedding_model: str = "text-embedding-3-small"

    chroma_mode: str = "local"
    chroma_path: str = "./chroma_data"
    chroma_host: str = "localhost"
    chroma_port: int = 8000
    chroma_collection: str = "petcare_transactions"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


settings = Settings()