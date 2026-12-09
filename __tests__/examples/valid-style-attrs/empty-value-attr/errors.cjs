module.exports = [
    {
        "type": "error",
        "message": "\"background-color\" has no value.",
        "raw": "background-color:;",
        "evidence": "<div style=\"color:red;background-color:;\"></div>",
        "line": 1,
        "col": 23,
        "rule": {
            "id": "valid-style-attrs",
            "description": "Style attributes must contain valid CSS declarations.",
            "link": "https://thecapsule.email/docs/codes/valid-style-attrs"
        },
        "fix": {
            "title": "Remove Declaration",
            "changes": [
                {
                    "from": 22,
                    "to": 40,
                    "insert": ""
                }
            ]
        }
    }
]
