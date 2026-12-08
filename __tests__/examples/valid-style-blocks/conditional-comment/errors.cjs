module.exports = [
    {
        "type": "error",
        "message": "\"body,table,td,p,a,span\" has no { } block, so CSS merges it into the \".ok\" rule on line 4, which stops working.",
        "raw": "body,table,td,p,a,span",
        "evidence": "body,table,td,p,a,span",
        "line": 3,
        "col": 1,
        "rule": {
            "id": "valid-style-blocks",
            "description": "<style> blocks must contain valid CSS: every selector needs a { } block, and every block must close.",
            "link": "https://thecapsule.email/docs/codes/valid-style-blocks"
        },
        "fix": {
            "title": "Remove Selector",
            "changes": [
                {
                    "from": 38,
                    "to": 61,
                    "insert": ""
                }
            ]
        }
    }
]
