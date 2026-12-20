# Proofboard | Codex evidence pack

Workshop attended 20 December 2026. Target date 20 January 2027. [Public repository](https://github.com/Mahesh8790/Proofboard) · [Runnable release v1.0.0](https://github.com/Mahesh8790/Proofboard/releases/tag/v1.0.0).

## Problem and result

A participant captured ten screenshots across six steps. A plain filename sort placed follow-up images before their parent. Proofboard lets the author check coverage, sequence the screenshots, add context and save an offline gallery with a manifest. The original images stayed outside this repository.

## Development record

This is a working map of the eight stages. The public challenge page names Understand and Automate. The six intermediate labels are descriptive and should be checked against the organizer's submission template.

| Stage | Work and evidence |
|---|---|
| Understand | Counted ten private screenshots across six numeric prefixes and confirmed the problem choice with the participant. See README and dd18db7. |
| Plan | Set acceptance criteria, a no-upload rule and separate public and private outputs in dd18db7. |
| Design | Chose a shared archive writer for browser and command line in 20fdac1. Each exported entry gets its own numeric path, so filenames cannot control archive locations. |
| Build | Added sample data, caption and stage fields, preview, removal, reorder and export in c379591. Browser changes stay in memory. |
| Test | Captured the failed continuation sort in 2f8e73b. Nine tests passed and one failed. The base name appeared after image 2 and image 10. |
| Review | Removed extensions before comparison in 320da1a. All ten tests then passed. Used Windows ZIP reading and SHA-256 to compare all ten private images in order to their sources. |
| Release | Built Proofboard.html using node build.js in d722670. The bundled script parsed and had no remote assets. A participant screenshot confirmed standalone startup and revealed an extra file picker. A targeted CSS rule now keeps the hidden input out of the layout. Participant screenshots of the rebuilt standalone page confirmed that the extra picker was gone. Try a sample displayed Original issue, Failing test and Verified fix in order, with three captures, three steps and no gaps. The privacy box was unchecked and download remained disabled. After privacy confirmation, the standalone app downloaded a 78,002-byte ZIP. Windows opened the archive and decoded all three 720 × 420 PNGs. The HTML image paths matched manifest order, and each image size and ZIP CRC32 matched its manifest entry. |
| Automate | The GitHub workflow in d722670 checks syntax, runs tests and builds an HTML artifact. Local commands ran successfully. [GitHub Actions run 50653101373](https://github.com/Mahesh8790/Proofboard/actions/runs/50653101373) passed on commit 7593f61. |

## Model and tool record

Codex (GPT-6 based) handled the stages above in one session. The exact effort selector for this build was not independently recorded. No claim is made about model switching or comparative cost. The model proposed the implementation and diagnosed the failed sort. Node executed the assertions, PowerShell compared files, Git recorded revisions, and the in-app browser checked the workflow. No model or cloud service is needed to use Proofboard.

## Replay

1. Run `node --test` in the project root. Expect ten passes. Run `node build.js` to recreate the standalone page.
2. Open Proofboard and choose Try a sample. Confirm three captures and no missing steps. Check the privacy box. Remove the second capture and confirm the missing step 2 warning and disabled download. These checks passed in the local browser preview.
3. Review the two remaining images, confirm the checkbox and select Download ZIP. A browser download event was observed. Extract the archive and open index.html for a manual review.
4. For a private folder, run the command in README. Compare the extracted images against originals in numeric step order. Keep the originals and resulting ZIP private.

## Limitations and next steps

The pack retains original image metadata. The review checkbox is a reminder, not automatic redaction. No draft survives a reload. Step gaps after the highest known step cannot be inferred. The public release contains the standalone application. The original screenshots and exported private gallery remain outside the repository. Official stage mapping and challenge submission are pending.
