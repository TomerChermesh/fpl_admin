class Settings:
    base_url: str = 'https://fantasy.premierleague.com/api'

    class Config:
        env_file: str = '.env'


settings: Settings = Settings()
