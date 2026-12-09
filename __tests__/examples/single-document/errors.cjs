module.exports = [
    {
        "type": "error",
        "message": "A second document starts at this <html> (the first <html> is on line 2). Merge the two into one document.",
        "raw": "<html>",
        "evidence": "<html>",
        "line": 4,
        "col": 1,
        "rule": {
            "id": "single-document",
            "description": "A file must contain exactly one HTML document.",
            "link": "https://thecapsule.email/docs/codes/single-document"
        }
    }
]
