module.exports = [
    {
        "type": "error",
        "message": "Extra \"}\" with no matching \"{\".",
        "raw": "}",
        "evidence": ".a{color:red}}",
        "line": 2,
        "col": 14,
        "rule": {
            "id": "valid-style-blocks",
            "description": "<style> blocks must contain valid CSS: every selector needs a { } block, and every block must close.",
            "link": "https://thecapsule.email/docs/codes/valid-style-blocks"
        },
        "fix": {
            "title": "Remove \"}\"",
            "changes": [
                {
                    "from": 21,
                    "to": 22,
                    "insert": ""
                }
            ]
        }
    },
    {
        "type": "error",
        "message": "Nested rule \"&:hover\" doesn't work in email CSS. Move it out of \".b\".",
        "raw": "&:hover{color:red}",
        "evidence": ".b{color:blue; &:hover{color:red} }",
        "line": 3,
        "col": 16,
        "rule": {
            "id": "valid-style-blocks",
            "description": "<style> blocks must contain valid CSS: every selector needs a { } block, and every block must close.",
            "link": "https://thecapsule.email/docs/codes/valid-style-blocks"
        },
        "fix": {
            "title": "Remove Rule",
            "changes": [
                {
                    "from": 38,
                    "to": 57,
                    "insert": ""
                }
            ]
        }
    },
    {
        "type": "error",
        "message": "This { } block has no selector.",
        "raw": "{color:green}",
        "evidence": "{color:green}",
        "line": 4,
        "col": 1,
        "rule": {
            "id": "valid-style-blocks",
            "description": "<style> blocks must contain valid CSS: every selector needs a { } block, and every block must close.",
            "link": "https://thecapsule.email/docs/codes/valid-style-blocks"
        },
        "fix": {
            "title": "Remove Block",
            "changes": [
                {
                    "from": 59,
                    "to": 73,
                    "insert": ""
                }
            ]
        }
    },
    {
        "type": "warning",
        "message": "\".c\" has an empty { } block.",
        "raw": ".c{}",
        "evidence": ".c{}",
        "line": 5,
        "col": 1,
        "rule": {
            "id": "valid-style-blocks",
            "description": "<style> blocks must contain valid CSS: every selector needs a { } block, and every block must close.",
            "link": "https://thecapsule.email/docs/codes/valid-style-blocks"
        },
        "fix": {
            "title": "Remove Rule",
            "changes": [
                {
                    "from": 73,
                    "to": 78,
                    "insert": ""
                }
            ]
        }
    },
    {
        "type": "error",
        "message": "\"!importnat\" should be \"!important\".",
        "raw": "!importnat",
        "evidence": ".d{color:red !importnat}",
        "line": 6,
        "col": 14,
        "rule": {
            "id": "valid-style-blocks",
            "description": "<style> blocks must contain valid CSS: every selector needs a { } block, and every block must close.",
            "link": "https://thecapsule.email/docs/codes/valid-style-blocks"
        },
        "fix": {
            "title": "Use !important",
            "changes": [
                {
                    "from": 91,
                    "to": 101,
                    "insert": "!important"
                }
            ]
        }
    }
]
