module.exports = [
    {
        "type": "error",
        "message": "\".a\" is missing its closing \"}\".",
        "raw": ".a",
        "evidence": ".a{color:red;",
        "line": 2,
        "col": 1,
        "rule": {
            "id": "valid-style-blocks",
            "description": "<style> blocks must contain valid CSS: every selector needs a { } block, and every block must close.",
            "link": "https://thecapsule.email/docs/codes/valid-style-blocks"
        },
        "fix": {
            "title": "Add \"}\"",
            "changes": [
                {
                    "from": 21,
                    "to": 21,
                    "insert": "}"
                }
            ]
        }
    },
    {
        "type": "error",
        "message": "\"@media (max-width:600px)\" is never closed. Add \"}\".",
        "raw": "@media (max-width:600px)",
        "evidence": "@media (max-width:600px){",
        "line": 4,
        "col": 1,
        "rule": {
            "id": "valid-style-blocks",
            "description": "<style> blocks must contain valid CSS: every selector needs a { } block, and every block must close.",
            "link": "https://thecapsule.email/docs/codes/valid-style-blocks"
        },
        "fix": {
            "title": "Add \"}\"",
            "changes": [
                {
                    "from": 81,
                    "to": 81,
                    "insert": "}"
                }
            ]
        }
    }
]
