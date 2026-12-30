"""Password hashing and signed bearer tokens using Python stdlib only."""
import base64
import hashlib
import hmac
import json
import os
import secrets
import time

_EPHEMERAL_SECRET = secrets.token_bytes(32)
_ITERATIONS = 260_000


def _signing_key() -> bytes:
    configured = os.environ.get('JAUVI_AUTH_SECRET')
    return configured.encode('utf-8') if configured else _EPHEMERAL_SECRET


def hash_password(password: str) -> str:
    salt = secrets.token_bytes(16)
    digest = hashlib.pbkdf2_hmac('sha256', password.encode('utf-8'), salt, _ITERATIONS)
    return f'pbkdf2_sha256${_ITERATIONS}${base64.b64encode(salt).decode()}${base64.b64encode(digest).decode()}'


def verify_password(password: str, stored_hash: str) -> bool:
    try:
        scheme, iterations_str, salt_b64, digest_b64 = stored_hash.split('$', 3)
        if scheme != 'pbkdf2_sha256':
            return False
        salt = base64.b64decode(salt_b64.encode())
        expected = base64.b64decode(digest_b64.encode())
        computed = hashlib.pbkdf2_hmac('sha256', password.encode('utf-8'), salt, int(iterations_str))
        return hmac.compare_digest(computed, expected)
    except Exception:
        return False


def create_access_token(user_id: str, role: str, ttl_seconds: int = 3600) -> str:
    payload = {'sub': user_id, 'role': role, 'exp': int(time.time()) + ttl_seconds}
    raw = base64.urlsafe_b64encode(json.dumps(payload, separators=(',', ':')).encode('utf-8')).rstrip(b'=')
    sig = hmac.new(_signing_key(), raw, hashlib.sha256).digest()
    sig_b64 = base64.urlsafe_b64encode(sig).rstrip(b'=')
    return f'{raw.decode()}.{sig_b64.decode()}'


def verify_access_token(token: str) -> dict | None:
    try:
        raw_str, sig_str = token.split('.', 1)
        raw = raw_str.encode('utf-8')
        expected_sig = hmac.new(_signing_key(), raw, hashlib.sha256).digest()
        sig_pad = '=' * (-len(sig_str) % 4)
        provided_sig = base64.urlsafe_b64decode((sig_str + sig_pad).encode('utf-8'))
        if not hmac.compare_digest(expected_sig, provided_sig):
            return None
        raw_pad = '=' * (-len(raw_str) % 4)
        payload = json.loads(base64.urlsafe_b64decode((raw_str + raw_pad).encode('utf-8')).decode('utf-8'))
        if int(payload.get('exp', 0)) < int(time.time()):
            return None
        return payload
    except Exception:
        return None
