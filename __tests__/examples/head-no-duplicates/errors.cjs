module.exports = [
    {
        "type": "error",
        "message": "A second <head>. The first is on line 1. Merge Into First <head> moves its tags there, skipping any the first already has.",
        "raw": "<head>",
        "evidence": "<head></head>",
        "line": 2,
        "col": 1,
        "rule": {
            "id": "head-no-duplicates",
            "description": "The head tag must not be a duplicate.",
            "link": "https://thecapsule.email/docs/codes/head-no-duplicates"
        },
        "fix": {
            "title": "Merge Into First <head>",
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
