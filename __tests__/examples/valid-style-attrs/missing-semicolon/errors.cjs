module.exports = [
    {
        "type": "error",
        "message": "Missing \";\" before \"background-color\".",
        "raw": "background-color",
        "evidence": "<span style=\"word-break: break-word; font-family: Arial, Helvetica Neue, Helvetica, sans-serif background-color: transparent;\"></span>",
        "line": 1,
        "col": 96,
        "rule": {
            "id": "valid-style-attrs",
            "description": "Style attributes must contain valid CSS declarations.",
            "link": "https://thecapsule.email/docs/codes/valid-style-attrs"
        },
        "fix": {
            "title": "Add \";\"",
            "changes": [
                {
                    "from": 94,
                    "to": 94,
                    "insert": ";"
                }
            ]
        }
    }
]
