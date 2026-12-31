#!/usr/bin/env python3
"""Checks that web app, API and database of a running instance work together.

It registers a throwaway user, so do not run it against the real instance.
"""

import base64
import hmac
import json
import secrets
import sys
import time
from http.cookiejar import CookieJar
from urllib.error import HTTPError
from urllib.request import HTTPCookieProcessor, Request, build_opener

if len(sys.argv) != 3:
    sys.exit("usage: smoke-test.py <base url> <invitation code>")
url, invitation = sys.argv[1:]
cookies = CookieJar()
browser = build_opener(HTTPCookieProcessor(cookies))


def send(method, path, body=None, more_headers=None):
    """Sends a request like the web app: with cookies and the CSRF token."""
    headers = {"Content-Type": "application/json", **(more_headers or {})}
    headers.update({"X-XSRF-TOKEN": cookie.value for cookie in cookies if cookie.name == "XSRF-TOKEN"})
    data = json.dumps(body).encode() if body else None
    with browser.open(Request(url + path, data, headers, method=method), timeout=20) as response:
        return response.read().decode()


def call(method, path, body=None):
    try:
        return send(method, path, body)
    except HTTPError as error:
        sys.exit(f"{method} {path}: status {error.code} {error.read().decode()}")


def call_api(method, path, body=None):
    return json.loads(call(method, "/api" + path, body) or "null")


def one_time_password(key):
    step = int(time.time()) // 30
    digest = hmac.digest(base64.b32decode(key), step.to_bytes(8, "big"), "sha1")
    offset = digest[-1] & 15
    number = int.from_bytes(digest[offset : offset + 4], "big") & 0x7FFFFFFF
    return f"{number % 1_000_000:06}"


def status_of_wrong_login(invented_address):
    """The outer reverse proxy appends the real address, here 10.0.0.1, to the one that a client invents."""
    try:
        send("POST", "/api/auth/login", {**credentials, "password": "wrong"},
             {"X-Forwarded-For": f"{invented_address}, 10.0.0.1"})
    except HTTPError as error:
        return error.code


def check(name, passed):
    if not passed:
        sys.exit(f"failed: {name}")
    print(f"ok: {name}")


check("web app", "<app-root" in call("GET", "/"))
check("API and database", call_api("GET", "/actuator/health")["status"] == "UP")

call_api("GET", "/auth/session")  # brings the CSRF token
credentials = {"username": f"smoke-{secrets.token_hex(4)}", "password": secrets.token_hex(16)}
session = call_api("POST", "/auth/register", {**credentials, "name": "Smoke Test", "invitation": invitation})
session = call_api("POST", "/auth/totp", {"code": one_time_password(session["setup"]["key"])})
check("registration", session["step"] == "DONE")

category = call_api("POST", "/categories", {"name": "Food", "icon": "pizza", "color": "#ff9900", "budget": 10})
transaction = {"categoryId": category["id"], "date": "2026-12-31", "amount": -12.5, "description": "Pizza"}
call_api("POST", "/transactions", transaction)
report = call_api("GET", "/reports/2026-12")
check("transaction and report", report["balance"] == -12.5 and report["categories"][0]["budgetExceeded"])

call_api("POST", "/auth/logout")
call_api("GET", "/auth/session")  # a new one, because the old one ended with the session
session = call_api("POST", "/auth/login", credentials)
check("logout and login", session["step"] == "TOTP")

# Comes last, because this client has to wait some minutes afterwards
statuses = [status_of_wrong_login(f"203.0.113.{number}") for number in range(11)]
check("limit for wrong passwords", statuses == 10 * [401] + [429])
