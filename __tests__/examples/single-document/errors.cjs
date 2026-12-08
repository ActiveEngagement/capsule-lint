module.exports = [
    {
        "type": "error",
        "message": "Another HTML document starts here; the first starts on line 1. Merge them into one document.",
        "raw": "<!DOCTYPE html>",
        "evidence": "<!DOCTYPE html>",
        "line": 3,
        "col": 1,
        "rule": {
            "id": "single-document",
            "description": "A file must contain exactly one HTML document.",
            "link": "https://thecapsule.email/docs/codes/single-document"
        }
    }
]
