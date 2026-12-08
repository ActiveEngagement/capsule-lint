module.exports = [
    {
        "type": "error",
        "message": "\"background\" has no value.",
        "raw": "background:",
        "evidence": ".b{background:}",
        "line": 3,
        "col": 4,
        "rule": {
            "id": "valid-style-blocks",
            "description": "<style> blocks must contain valid CSS: every selector needs a { } block, and every block must close.",
            "link": "https://thecapsule.email/docs/codes/valid-style-blocks"
        },
        "fix": {
            "title": "Remove Declaration",
            "changes": [
                {
                    "from": 25,
                    "to": 36,
                    "insert": ""
                }
            ]
        }
    }
]
