# ZIA URL List Linter API

A small HTTP API that validates, normalizes and de-duplicates URL and domain lists before you import them into **Zscaler Internet Access (ZIA)** custom URL categories or allow/deny lists.

## Endpoint

`POST /api/lint`

Send JSON with either an array or a text block (one entry per line):

```json
{ "urls": ["https://Example.com/path/?a=1", "example.com/path", "not a domain"] }
```

```json
{ "text": "example.com\n.wildcard.example.org\n# comment" }
```

## Response

```json
{
  "counts": { "valid": 2, "invalid": 1, "duplicates": 1 },
  "valid": ["example.com/path", ".wildcard.example.org"],
  "invalid": [{ "line": 3, "entry": "not a domain", "reason": "Invalid host: not a domain" }],
  "duplicates": ["example.com/path"]
}
```

Limit: 5000 entries per request.

## Related

- PHP library: https://github.com/cybersealin/zia-list-lint-php
- Zscaler deployment and managed services by CyberSeal Infosec Solutions: https://www.thecyberseal.com/services/zscaler
