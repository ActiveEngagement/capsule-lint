module.exports = [
    {
        "type": "error",
        "message": "Extra \"}\" in a style attribute.",
        "raw": "}",
        "evidence": "<p style=\"color:red}; width:10px; {font-size:1px}\"></p>",
        "line": 1,
        "col": 20,
        "rule": {
            "id": "valid-style-attrs",
            "description": "Style attributes must contain valid CSS declarations.",
            "link": "https://thecapsule.email/docs/codes/valid-style-attrs"
        },
        "fix": {
            "title": "Remove \"}\"",
            "changes": [
                {
                    "from": 19,
                    "to": 20,
                    "insert": ""
                }
            ]
        }
    },
    {
        "type": "error",
        "message": "A style attribute can't contain a { } block.",
        "raw": "{font-size:1px}",
        "evidence": "<p style=\"color:red}; width:10px; {font-size:1px}\"></p>",
        "line": 1,
        "col": 35,
        "rule": {
            "id": "valid-style-attrs",
            "description": "Style attributes must contain valid CSS declarations.",
            "link": "https://thecapsule.email/docs/codes/valid-style-attrs"
        },
        "fix": {
            "title": "Remove Rule",
            "changes": [
                {
                    "from": 34,
                    "to": 49,
                    "insert": ""
                }
            ]
        }
    }
]
