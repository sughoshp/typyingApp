from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    MONGODB_URL: str
    DATABASE_NAME: str
    SECRET_KEY: str
    ALGORITHM: str
    ACCESS_TOKEN_EXPIRE_MINUTES: int
    REFRESH_TOKEN_EXPIRE_MINUTES: int
    SENDERID: str
    MSG91_AUTH_KEY: str
    DTL_TEMPLATE_ID: str

    model_config = SettingsConfigDict(
        env_file=".env",
        case_sensitive=True,
        extra="allow" # Optional: allows extra env vars without crashing
    )

settings = Settings()