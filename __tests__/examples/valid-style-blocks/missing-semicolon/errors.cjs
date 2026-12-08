module.exports = [
    {
        "type": "error",
        "message": "Missing \";\" before \"background\".",
        "raw": "background",
        "evidence": ".b{font-family:Arial sans-serif background:blue}",
        "line": 3,
        "col": 33,
        "rule": {
            "id": "valid-style-blocks",
            "description": "<style> blocks must contain valid CSS: every selector needs a { } block, and every block must close.",
            "link": "https://thecapsule.email/docs/codes/valid-style-blocks"
        },
        "fix": {
            "title": "Add \";\"",
            "changes": [
                {
                    "from": 53,
                    "to": 53,
                    "insert": ";"
                }
            ]
        }
    }
]
