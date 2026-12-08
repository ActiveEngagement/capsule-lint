module.exports = [
    {
        "type": "error",
        "message": "<div> is never closed. Add </div> at the end.",
        "raw": "<div>",
        "evidence": "<div>",
        "line": 1,
        "col": 1,
        "rule": {
            "id": "tag-pair",
            "description": "Every start tag needs a matching end tag.",
            "link": "https://thecapsule.email/docs/codes/tag-pair"
        },
        "fix": {
            "title": "Close Tag",
            "changes": [
                {
                    "from": 39,
                    "to": 39,
                    "insert": "</div>"
                }
            ]
        }
    }
]
