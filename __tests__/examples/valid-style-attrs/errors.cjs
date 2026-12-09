module.exports = [
    {
        "type": "error",
        "message": "\"eb-garamond, serif\" is missing the \":\" between property and value.",
        "raw": "eb-garamond, serif;",
        "evidence": "<div style=\"eb-garamond, serif; background-color:; :red;color=red;\"></div>",
        "line": 1,
        "col": 13,
        "rule": {
            "id": "valid-style-attrs",
            "description": "Style attributes must contain valid CSS declarations.",
            "link": "https://thecapsule.email/docs/codes/valid-style-attrs"
        },
        "fix": {
            "title": "Remove Declaration",
            "changes": [
                {
                    "from": 12,
                    "to": 32,
                    "insert": ""
                }
            ]
        }
    },
    {
        "type": "error",
        "message": "\"background-color\" has no value.",
        "raw": "background-color:;",
        "evidence": "<div style=\"eb-garamond, serif; background-color:; :red;color=red;\"></div>",
        "line": 1,
        "col": 33,
        "rule": {
            "id": "valid-style-attrs",
            "description": "Style attributes must contain valid CSS declarations.",
            "link": "https://thecapsule.email/docs/codes/valid-style-attrs"
        },
        "fix": {
            "title": "Remove Declaration",
            "changes": [
                {
                    "from": 32,
                    "to": 51,
                    "insert": ""
                }
            ]
        }
    },
    {
        "type": "error",
        "message": "\":red\" has no property name.",
        "raw": ":red;",
        "evidence": "<div style=\"eb-garamond, serif; background-color:; :red;color=red;\"></div>",
        "line": 1,
        "col": 52,
        "rule": {
            "id": "valid-style-attrs",
            "description": "Style attributes must contain valid CSS declarations.",
            "link": "https://thecapsule.email/docs/codes/valid-style-attrs"
        },
        "fix": {
            "title": "Remove Declaration",
            "changes": [
                {
                    "from": 51,
                    "to": 56,
                    "insert": ""
                }
            ]
        }
    },
    {
        "type": "error",
        "message": "\"color=red\" is missing the \":\" between property and value.",
        "raw": "color=red;",
        "evidence": "<div style=\"eb-garamond, serif; background-color:; :red;color=red;\"></div>",
        "line": 1,
        "col": 57,
        "rule": {
            "id": "valid-style-attrs",
            "description": "Style attributes must contain valid CSS declarations.",
            "link": "https://thecapsule.email/docs/codes/valid-style-attrs"
        },
        "fix": {
            "title": "Remove Declaration",
            "changes": [
                {
                    "from": 56,
                    "to": 66,
                    "insert": ""
                }
            ]
        }
    }
]
