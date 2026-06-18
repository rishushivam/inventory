from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "Inventory Management System"
    database_url: str = "postgresql://inventory_user:inventory_password@localhost:5432/inventory_db"
    secret_key: str = "change-this-secret-key-for-production"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 1440

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()
