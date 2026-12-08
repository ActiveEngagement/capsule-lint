module.exports = [
    {
        "type": "error",
        "message": "</div> has no matching <div>.",
        "raw": "</div>",
        "evidence": "</div>",
        "line": 4,
        "col": 1,
        "rule": {
            "id": "tag-pair",
            "description": "Every start tag needs a matching end tag.",
            "link": "https://thecapsule.email/docs/codes/tag-pair"
        },
        "fix": {
            "title": "Remove Tag",
            "changes": [
                {
                    "from": 36,
                    "to": 42,
                    "insert": ""
                }
            ]
        }
    }
]
