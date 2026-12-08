module.exports = [
    {
        "type": "error",
        "message": "<custom> is never closed. Self-close it: <custom … />.",
        "raw": "<custom name=\"opencounter\" type=\"tracking\">",
        "evidence": "<div><custom name=\"opencounter\" type=\"tracking\"><custom name=\"usermatch\" type=\"tracking\"/></div>",
        "line": 1,
        "col": 6,
        "rule": {
            "id": "tag-pair",
            "description": "Every start tag needs a matching end tag.",
            "link": "https://thecapsule.email/docs/codes/tag-pair"
        },
        "fix": {
            "title": "Self-Close Tag",
            "changes": [
                {
                    "from": 47,
                    "to": 47,
                    "insert": "/"
                }
            ]
        }
    },
    {
        "type": "error",
        "message": "<td> and 2 tags around it are never closed. Add </td></tr></table> at the end.",
        "raw": "<td>",
        "evidence": "<table><tr><td><table><tr><td>x</td></tr></table>",
        "line": 2,
        "col": 12,
        "rule": {
            "id": "tag-pair",
            "description": "Every start tag needs a matching end tag.",
            "link": "https://thecapsule.email/docs/codes/tag-pair"
        },
        "fix": {
            "title": "Close Tag",
            "changes": [
                {
                    "from": 153,
                    "to": 153,
                    "insert": "</td></tr></table>"
                }
            ]
        }
    },
    {
        "type": "error",
        "message": "</div> has no matching <div>.",
        "raw": "</div>",
        "evidence": "</div>",
        "line": 3,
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
                    "from": 147,
                    "to": 154,
                    "insert": ""
                }
            ]
        }
    }
]
