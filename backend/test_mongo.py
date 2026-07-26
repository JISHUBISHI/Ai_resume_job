import sys
from pymongo import MongoClient

uri = "mongodb+srv://talentos:%3CAgnik28%3E@cluster0.hu417.mongodb.net/?appName=Cluster0"

print("Testing connection...")
try:
    client = MongoClient(uri, serverSelectionTimeoutMS=5000)
    db = client.get_default_database("talentos")
    # trigger a network call
    client.admin.command('ping')
    print("Connection successful!")
except Exception as e:
    print("Error:", e)
    sys.exit(1)
