module.exports = [
    {
        "type": "error",
        "message": "\".container\" has no { } block.",
        "raw": ".container",
        "evidence": "    .container",
        "line": 2,
        "col": 5,
        "rule": {
            "id": "valid-style-blocks",
            "description": "<style> blocks must contain valid CSS: every selector needs a { } block, and every block must close.",
            "link": "https://thecapsule.email/docs/codes/valid-style-blocks"
        },
        "fix": {
            "title": "Remove Selector",
            "changes": [
                {
                    "from": 8,
                    "to": 23,
                    "insert": ""
                }
            ]
        }
    },
    {
        "type": "error",
        "message": "\"@-ms-viewport\" has no { } block.",
        "raw": "@-ms-viewport",
        "evidence": "    @-ms-viewport",
        "line": 3,
        "col": 5,
        "rule": {
            "id": "valid-style-blocks",
            "description": "<style> blocks must contain valid CSS: every selector needs a { } block, and every block must close.",
            "link": "https://thecapsule.email/docs/codes/valid-style-blocks"
        },
        "fix": {
            "title": "Remove @-ms-viewport",
            "changes": [
                {
                    "from": 23,
                    "to": 41,
                    "insert": ""
                }
            ]
        }
    },
    {
        "type": "error",
        "message": "\"@import url(https://x.com/a.css)\" is missing its \";\".",
        "raw": "@import url(https://x.com/a.css)",
        "evidence": "    @import url(https://x.com/a.css)",
        "line": 6,
        "col": 5,
        "rule": {
            "id": "valid-style-blocks",
            "description": "<style> blocks must contain valid CSS: every selector needs a { } block, and every block must close.",
            "link": "https://thecapsule.email/docs/codes/valid-style-blocks"
        },
        "fix": {
            "title": "Add \";\"",
            "changes": [
                {
                    "from": 140,
                    "to": 140,
                    "insert": ";"
                }
            ]
        }
    }
]
