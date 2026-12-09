module.exports = [
    {
        "type": "error",
        "message": "Duplicate <title>. The first is on line 1.",
        "raw": "<title>B</title>",
        "evidence": "<title>B</title><base href=\"https://a.com/\"><base href=\"https://b.com/\"><meta name=\"Viewport\" content=\"width=600\"><meta charset=\"utf-8\"><meta name=\"description\" content=\"x\"></head>",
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
        "message": "Duplicate <base>. The first is on line 2.",
        "raw": "<base href=\"https://b.com/\">",
        "evidence": "<title>B</title><base href=\"https://a.com/\"><base href=\"https://b.com/\"><meta name=\"Viewport\" content=\"width=600\"><meta charset=\"utf-8\"><meta name=\"description\" content=\"x\"></head>",
        "line": 2,
        "col": 45,
        "rule": {
            "id": "head-no-duplicate-tags",
            "description": "A <head> must not repeat <title>, <base> or the same <meta>.",
            "link": "https://thecapsule.email/docs/codes/head-no-duplicate-tags"
        },
        "fix": {
            "title": "Remove Duplicate",
            "changes": [
                {
                    "from": 146,
                    "to": 174,
                    "insert": ""
                }
            ]
        }
    },
    {
        "type": "error",
        "message": "Duplicate <meta name=\"viewport\">. The first is on line 1.",
        "raw": "<meta name=\"Viewport\" content=\"width=600\">",
        "evidence": "<title>B</title><base href=\"https://a.com/\"><base href=\"https://b.com/\"><meta name=\"Viewport\" content=\"width=600\"><meta charset=\"utf-8\"><meta name=\"description\" content=\"x\"></head>",
        "line": 2,
        "col": 73,
        "rule": {
            "id": "head-no-duplicate-tags",
            "description": "A <head> must not repeat <title>, <base> or the same <meta>.",
            "link": "https://thecapsule.email/docs/codes/head-no-duplicate-tags"
        },
        "fix": {
            "title": "Remove Duplicate",
            "changes": [
                {
                    "from": 174,
                    "to": 216,
                    "insert": ""
                }
            ]
        }
    },
    {
        "type": "error",
        "message": "Duplicate <meta charset>. The first is on line 1.",
        "raw": "<meta charset=\"utf-8\">",
        "evidence": "<title>B</title><base href=\"https://a.com/\"><base href=\"https://b.com/\"><meta name=\"Viewport\" content=\"width=600\"><meta charset=\"utf-8\"><meta name=\"description\" content=\"x\"></head>",
        "line": 2,
        "col": 115,
        "rule": {
            "id": "head-no-duplicate-tags",
            "description": "A <head> must not repeat <title>, <base> or the same <meta>.",
            "link": "https://thecapsule.email/docs/codes/head-no-duplicate-tags"
        },
        "fix": {
            "title": "Remove Duplicate",
            "changes": [
                {
                    "from": 216,
                    "to": 238,
                    "insert": ""
                }
            ]
        }
    }
]
