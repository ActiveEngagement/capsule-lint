module.exports = [
    {
        "type": "error",
        "message": "A second <body>. The first is on line 1. Merge Into First <body> moves its content there.",
        "raw": "<body>",
        "evidence": "<body></body>",
        "line": 2,
        "col": 1,
        "rule": {
            "id": "body-no-duplicates",
            "description": "The body tag must not be a duplicate.",
            "link": "https://thecapsule.email/docs/codes/body-no-duplicates"
        },
        "fix": {
            "title": "Merge Into First <body>",
            "changes": [
                {
                    "from": 14,
                    "to": 27,
                    "insert": ""
                }
            ]
        },
        "ranges": [
            {
                "from": 14,
                "to": 20
            },
            {
                "from": 20,
                "to": 27
            }
        ]
    }
]
