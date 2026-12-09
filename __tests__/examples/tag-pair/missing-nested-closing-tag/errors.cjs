module.exports = [
    {
        "type": "error",
        "message": "<span> is never closed. Add </span> before </div> on line 4.",
        "raw": "<span>",
        "evidence": "    <span>1",
        "line": 3,
        "col": 5,
        "rule": {
            "id": "tag-pair",
            "description": "Every start tag needs a matching end tag.",
            "link": "https://thecapsule.email/docs/codes/tag-pair"
        },
        "fix": {
            "title": "Close Tag",
            "changes": [
                {
                    "from": 37,
                    "to": 37,
                    "insert": "</span>"
                }
            ]
        }
    }
]
