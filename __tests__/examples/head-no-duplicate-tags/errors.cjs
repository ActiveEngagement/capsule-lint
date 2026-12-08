module.exports = [
    {
        "type": "error",
        "message": "Duplicate <title>. The first is on line 1.",
        "raw": "<title>",
        "evidence": "<title>B</title><meta name=\"Viewport\" content=\"width=600\"><meta charset=\"utf-8\"><meta name=\"description\" content=\"x\"></head>",
        "line": 2,
        "col": 1,
        "rule": {
            "id": "head-no-duplicate-tags",
            "description": "A <head> must not repeat <title>, <base> or the same <meta>.",
            "link": "https://thecapsule.email/docs/codes/head-no-duplicate-tags"
        },
        "fix": {
            "title": "Remove Duplicate",
            "changes": [
                {
                    "from": 102,
                    "to": 118,
                    "insert": ""
                }
            ]
        }
    },
    {
        "type": "error",
        "message": "Duplicate <meta name=\"viewport\">. The first is on line 1.",
        "raw": "<meta name=\"Viewport\" content=\"width=600\">",
        "evidence": "<title>B</title><meta name=\"Viewport\" content=\"width=600\"><meta charset=\"utf-8\"><meta name=\"description\" content=\"x\"></head>",
        "line": 2,
        "col": 17,
        "rule": {
            "id": "head-no-duplicate-tags",
            "description": "A <head> must not repeat <title>, <base> or the same <meta>.",
            "link": "https://thecapsule.email/docs/codes/head-no-duplicate-tags"
        },
        "fix": {
            "title": "Remove Duplicate",
            "changes": [
                {
                    "from": 118,
                    "to": 160,
                    "insert": ""
                }
            ]
        }
    },
    {
        "type": "error",
        "message": "Duplicate <meta charset>. The first is on line 1.",
        "raw": "<meta charset=\"utf-8\">",
        "evidence": "<title>B</title><meta name=\"Viewport\" content=\"width=600\"><meta charset=\"utf-8\"><meta name=\"description\" content=\"x\"></head>",
        "line": 2,
        "col": 59,
        "rule": {
            "id": "head-no-duplicate-tags",
            "description": "A <head> must not repeat <title>, <base> or the same <meta>.",
            "link": "https://thecapsule.email/docs/codes/head-no-duplicate-tags"
        },
        "fix": {
            "title": "Remove Duplicate",
            "changes": [
                {
                    "from": 160,
                    "to": 182,
                    "insert": ""
                }
            ]
        }
    }
]
