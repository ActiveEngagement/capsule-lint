module.exports = [
    {
        "type": "error",
        "message": "\"p\" has no { } block, so CSS merges it into the \".wrapper\" rule on line 4, which stops working.",
        "raw": "p",
        "evidence": "    p",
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
                    "to": 14,
                    "insert": ""
                }
            ]
        }
    },
    {
        "type": "error",
        "message": "\"table td\" has no { } block, so CSS merges it into the \".wrapper\" rule on line 4, which stops working.",
        "raw": "table td",
        "evidence": "    table td",
        "line": 3,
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
                    "from": 14,
                    "to": 27,
                    "insert": ""
                }
            ]
        }
    },
    {
        "type": "error",
        "message": "\".pad\" has no { } block.",
        "raw": ".pad",
        "evidence": "      .pad",
        "line": 6,
        "col": 7,
        "rule": {
            "id": "valid-style-blocks",
            "description": "<style> blocks must contain valid CSS: every selector needs a { } block, and every block must close.",
            "link": "https://thecapsule.email/docs/codes/valid-style-blocks"
        },
        "fix": {
            "title": "Remove Selector",
            "changes": [
                {
                    "from": 99,
                    "to": 110,
                    "insert": ""
                }
            ]
        }
    },
    {
        "type": "error",
        "message": "\"h1\" has no { } block.",
        "raw": "h1",
        "evidence": "      h1",
        "line": 7,
        "col": 7,
        "rule": {
            "id": "valid-style-blocks",
            "description": "<style> blocks must contain valid CSS: every selector needs a { } block, and every block must close.",
            "link": "https://thecapsule.email/docs/codes/valid-style-blocks"
        },
        "fix": {
            "title": "Remove Selector",
            "changes": [
                {
                    "from": 110,
                    "to": 119,
                    "insert": ""
                }
            ]
        }
    }
]
