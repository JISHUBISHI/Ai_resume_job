from app.core.security import create_token, decode_token, hash_password, verify_password
from datetime import timedelta


def test_password_hash_and_token_roundtrip():
    password_hash = hash_password("correct-horse-battery")
    assert verify_password("correct-horse-battery", password_hash)
    token = create_token("user-1", "recruiter", timedelta(minutes=5), "access")
    payload = decode_token(token)
    assert payload["sub"] == "user-1"
    assert payload["role"] == "recruiter"
    assert payload["type"] == "access"
