module.exports = [
    {
        "type": "warning",
        "message": "\"@media print\" is empty.",
        "raw": "@media print {}",
        "evidence": "@media print {}",
        "line": 2,
        "col": 1,
        "rule": {
            "id": "valid-style-blocks",
            "description": "<style> blocks must contain valid CSS: every selector needs a { } block, and every block must close.",
            "link": "https://thecapsule.email/docs/codes/valid-style-blocks"
        },
        "fix": {
            "title": "Remove @media",
            "changes": [
                {
                    "from": 8,
                    "to": 24,
                    "insert": ""
                }
            ]
        }
    },
    {
        "type": "error",
        "message": "@media needs a { } block, not \";\".",
        "raw": "@media screen;",
        "evidence": "@media screen;",
        "line": 3,
        "col": 1,
        "rule": {
            "id": "valid-style-blocks",
            "description": "<style> blocks must contain valid CSS: every selector needs a { } block, and every block must close.",
            "link": "https://thecapsule.email/docs/codes/valid-style-blocks"
        },
        "fix": {
            "title": "Remove @media",
            "changes": [
                {
                    "from": 24,
                    "to": 39,
                    "insert": ""
                }
            ]
        }
    },
    {
        "type": "error",
        "message": "The double quote here is never closed. Add \".",
        "raw": "\"",
        "evidence": "a[href=\"x] { color: red }",
        "line": 4,
        "col": 8,
        "rule": {
            "id": "valid-style-blocks",
            "description": "<style> blocks must contain valid CSS: every selector needs a { } block, and every block must close.",
            "link": "https://thecapsule.email/docs/codes/valid-style-blocks"
        }
    },
    {
        "type": "error",
        "message": "Comment is never closed. Add \"*/\".",
        "raw": "/*",
        "evidence": "/* never closed",
        "line": 6,
        "col": 1,
        "rule": {
            "id": "valid-style-blocks",
            "description": "<style> blocks must contain valid CSS: every selector needs a { } block, and every block must close.",
            "link": "https://thecapsule.email/docs/codes/valid-style-blocks"
        },
        "fix": {
            "title": "Close Comment",
            "changes": [
                {
                    "from": 100,
                    "to": 100,
                    "insert": " */"
                }
            ]
        }
    }
]
