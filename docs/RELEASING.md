# Releasing the website

Merging a pull request into `master` publishes the website automatically when
the version in `package.json` is higher than the previous version on `master`.
The website has its own version, independent of the Papyrus app and server.

## Publish a release

Include the site changes and the version bump in the same pull request
against `master`. Run `npm version patch --no-git-tag-version` on the source
branch to update both `package.json` and `package-lock.json`. Use `minor` or
`major` for a larger increment. If `development` already contains the changes
and the new version, open the pull request directly from `development`.

Once the **build** check passes and the pull request is approved, choose
**Create a merge commit**. The [Website release workflow](../.github/workflows/release.yml)
tests, builds and deploys the merged commit. It verifies the revision at
[version.json](https://papyrus-reader.com/version.json) before creating the
version tag and publishing the archive and checksum on GitHub.

If you prefer to prepare the pull request from the command line, run
`scripts/prepare-release.sh MAJOR.MINOR.PATCH` from a clean checkout of
the latest `development` with the GitHub CLI signed in. The script creates
a branch, incorporates `master`, bumps the version and opens the pull request.

## Retry a failed release

After correcting the cause, rerun the failed jobs on the original release
run. You can also run **Website release** manually on `master` while it still
points to the release commit. If the tag belongs to a different commit,
use a new version. See the [deployment guide](DEPLOYMENT.md) for host
configuration and rollback.

## Check the build

To reproduce the CI checks locally, use Node.js 22, npm, Python 3 and Docker
Compose. From the repository root, run the following commands.

```sh
python3 -m unittest discover -s scripts/tests -v
python3 scripts/check_deployment.py
npm ci
npm test
npm run build
```

The Python checks cover release selection, archive installation, status
collection and the website's Compose configuration. The JavaScript tests
cover theme preferences, release links, service status and asset versioning.

The build compiles Sass, minifies JavaScript and copies the public assets
into `build/`. To avoid extra requests on first paint, `scripts/stamp-version.js`
embeds the stylesheet and early theme script in both pages. It adds a content
hash to asset URLs and writes the website version and build revision to
`build/version.json`. The release workflow supplies the revision through
`BUILD_REVISION`.
