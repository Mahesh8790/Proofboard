# Proofboard

Turn a folder of screenshots into a reviewable submission ZIP on your own computer.

[Download Proofboard 1.0.0](https://github.com/Mahesh8790/Proofboard/releases/download/v1.0.0/Proofboard.html) · [View the Codex evidence pack](EVIDENCE.md) · [Automated checks](https://github.com/Mahesh8790/Proofboard/actions)

Save the HTML file and open it in a browser. Choose **Try a sample** to explore without using private images.

## Why

One workshop produced ten screenshots for six numbered steps. Extra captures had names like “image 2”. Manually sorting those files made it hard to spot gaps, check the order or tell which pictures would be shared.

## Acceptance criteria

- Open the app offline, import images without changing them, and keep multiple views of one step together.
- Flag missing numbered steps and exact duplicates. Let the author edit captions and order.
- Open an exported gallery offline, with an index, original image bytes and a machine-readable manifest.
- Keep the project and personal evidence separate. Never upload files automatically.

## Run locally

Double-click the standalone Proofboard.html release, or open index.html with its neighboring files. Choose Try a sample for generated example captures. Add your own images on an empty board. A first batch sorts automatically. Use Sort by step after adding more files, or use the arrows to make a custom sequence.

Start names with 01, 02, 03 and so on. Related captures such as 03-Checkout.png and 03-Checkout image 2.png share a step. Duplicate detection compares the complete file bytes. The editable stage field accepts custom labels. Review captions, original image contents and metadata before downloading. Extract the ZIP and open its index.html.

The browser accepts at most 150 images totaling 120 MiB. Closing or refreshing the tab discards work. There is no upload service or automatic redaction.

## Command line and verification

With Node.js 22 or later, no install is needed.

~~~sh
node --test
node build.js
node pack.js ./private ./review.zip "Workshop evidence"
~~~

The CLI takes regular PNG, JPEG and WebP files directly inside the folder. It checks signatures only. The browser also checks that each image decodes. CLI exports skip the interactive privacy prompt and refuse to overwrite an existing ZIP. Review the archive privately before sharing.

See EVIDENCE.md for test results, release status and the lifecycle record.
