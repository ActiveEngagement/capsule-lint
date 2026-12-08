module.exports = [
    {
        "type": "error",
        "message": "<!--<![endif]--> has no matching <!--[if …]><!-->.",
        "raw": "<!--<![endif]-->",
        "evidence": "<html><head><!--<![endif]--><title>x</title></head>",
        "line": 1,
        "col": 13,
        "rule": {
            "id": "conditional-comments",
            "description": "Conditional comments (<!--[if …]> … <![endif]-->) must be opened and closed in pairs.",
            "link": "https://thecapsule.email/docs/codes/conditional-comments"
        },
        "fix": {
            "title": "Remove Comment",
            "changes": [
                {
                    "from": 12,
                    "to": 28,
                    "insert": ""
                }
            ]
        }
    },
    {
        "type": "error",
        "message": "<!--[if !mso]><!--> is never closed. End it with <!--<![endif]-->.",
        "raw": "<!--[if !mso]><!-->",
        "evidence": "<!--[if !mso]><!--><div>b</div>",
        "line": 4,
        "col": 1,
        "rule": {
            "id": "conditional-comments",
            "description": "Conditional comments (<!--[if …]> … <![endif]-->) must be opened and closed in pairs.",
            "link": "https://thecapsule.email/docs/codes/conditional-comments"
        }
    },
    {
        "type": "error",
        "message": "<!--[if mso]> is never closed. End it with <![endif]-->.",
        "raw": "<!--[if mso]>",
        "evidence": "<!--[if mso]><table><tr><td>",
        "line": 5,
        "col": 1,
        "rule": {
            "id": "conditional-comments",
            "description": "Conditional comments (<!--[if …]> … <![endif]-->) must be opened and closed in pairs.",
            "link": "https://thecapsule.email/docs/codes/conditional-comments"
        }
    }
]
