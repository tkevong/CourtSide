import os
from dotenv import load_dotenv

# Load .env from project root
load_dotenv(os.path.join(os.path.dirname(__file__), '..', '.env'))

DB_CONFIG = {
    'host': 'localhost',
    'port': 5432,
    'dbname': 'courtside',
    'user': 'courtside',
    'password': 'courtside_dev',
}

# nba_api rate limiting
API_DELAY = 0.6  # seconds between requests
API_TIMEOUT = 30
MAX_RETRIES = 3
