module.exports = [
    {
        "type": "error",
        "message": "Duplicate <!DOCTYPE>. The first is on line 1.",
        "raw": "<!DOCTYPE HTML PUBLIC \"-//W3C//DTD HTML 4.01 Transitional//EN\"\n  \"http://www.w3.org/TR/html4/loose.dtd\">",
        "evidence": "<!DOCTYPE HTML PUBLIC \"-//W3C//DTD HTML 4.01 Transitional//EN\"",
        "line": 2,
        "col": 1,
        "rule": {
            "id": "doctype-no-duplicates",
            "description": "A document must have only one <!DOCTYPE>.",
            "link": "https://thecapsule.email/docs/codes/doctype-no-duplicates"
        },
        "fix": {
            "title": "Remove Duplicate",
            "changes": [
                {
                    "from": 16,
                    "to": 121,
                    "insert": ""
                }
            ]
        }
    }
]
