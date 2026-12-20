# Repository Guidelines

Proofboard helps a workshop participant turn scattered screenshots into a private review pack. Keep the browser app usable by opening index.html from disk. Use native browser features and Node built-ins only.

## Structure

Keep grouping and export logic in core.js and the document layout in index.html and style.css. Use app.js for DOM and file handling. Both the CLI and browser must use the same archive writer. Use two spaces, camelCase and small named functions.

## Verification

Run node --test with Node 22 or newer. Test multi-image ordering, duplicate handling, invalid inputs, output safety and ZIP compatibility. Check the sample in a browser before publishing. Include the steps and observed results with each fix.

## Privacy

Use generated illustrations or synthetic data in demos. Never commit local evidence, reports, credentials or personal paths. Do not add analytics, uploads, external fonts or other network dependencies. Treat filenames and captions as untrusted text. Never modify the input folder or overwrite a pack without explicit user action.

## Delivery

Use short, imperative commit subjects. Describe changes and testing in the pull request. Keep a dated record of verified outcomes in EVIDENCE.md. Clearly identify unverified release or publication steps.
