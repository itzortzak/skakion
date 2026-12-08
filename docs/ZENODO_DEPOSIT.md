# Zenodo deposit checklist — v1.0.0

## Status
Prepared for owner review; no DOI has been minted or reserved by this workflow. The draft JSON in this directory is not an active root-level .zenodo.json. It intentionally does not set a licence, access right, publication date, ORCID or institutional affiliation. The owner must confirm these fields; the actual publication date should be used.

## Recommended deposit
Use a manual software deposit if the complete runnable package is to be preserved alongside the source and documentation. Zenodo GitHub integration archives a repository release, not necessarily every separately built release asset. Use one deposition route to avoid duplicate records for the same version. Before publishing, verify that an existing SKAKION record has not already been created by the owner.

1. Review the project licence and third-party notices. The independent Stockfish engine remains GPL-3.0; do not apply a conflicting licence to it. Confirm the corresponding-source obligations, including the neural network resources and build instructions. The project owner has not chosen a licence for the application.
2. Obtain the verified web ZIP and SHA256SUMS.txt from the release-package artifact at https://github.com/itzortzak/skakion/actions/runs/48093260668 (or the later documentation-inclusive verified build). Verify checksums before archiving.
3. Include a source snapshot of the exact corresponding commit, the user guide, teacher guide, technical report and QA report. Do not upload student data, credentials or personal progress backups. Use the same version and record the commit hash.
4. Sign in at https://zenodo.org/ and choose New upload, resource type Software. Copy the reviewed title, creator, abstract, version and keywords from zenodo-metadata.draft.json. Select the access and licence terms only after review. Use the actual publication date.
5. For manual deposition, reserve a DOI in the form if desired; a reserved DOI is not a published record. If using the GitHub integration instead, enable the repository before publishing the chosen GitHub Release. Do not activate automatic deposit while licence and metadata are unresolved.
6. Review all files and metadata; publish only when authorized. Verify the DOI resolves to the actual version record. Preserve the version DOI for exact citation; use the concept DOI only for citing the evolving project.
7. Update CITATION.cff with the real DOI, date and confirmed licence; update README with the verified DOI link. Never enter a guessed DOI.

Official instructions:
- https://help.zenodo.org/docs/deposit/create-new-upload/
- https://help.zenodo.org/docs/github/enable-repository/
- https://help.zenodo.org/docs/github/archive-software/github-upload/
- https://help.zenodo.org/docs/github/describe-software/citation-file/

## GitHub publication
The original RC was tested successfully, but the release API returned HTTP 403. The stable build tests and packaging succeeded (run 48093260668). Publishing is not yet verified. Repository owner: create the RC release with exact target f98b6a4cbd3199cde79db073b9798fa94c77f9b0 and its artifact if retaining the prerelease sequence; publish stable v1.0.0 using the exact tested commit of the selected package, not an arbitrary current branch. For manual stable publishing, attach the ZIP and SHA256SUMS.txt. In Settings > Pages choose GitHub Actions, then run Deploy SKAKION to Pages for the intended commit/branch; verify the deployed version, assets, actual game and offline behaviour. The expected address https://itzortzak.github.io/skakion/ is not a confirmed live deployment.
