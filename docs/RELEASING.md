# Releasing the website

The website has its own version in `package.json`, independent of the Papyrus
app and server. Send ordinary changes to `development` without bumping the
version. The **Website build** workflow checks pull requests and pushes to
`development` and `master`. Production deployment happens through the separate
**Website release** workflow.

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

## Prepare a release

Start from a clean checkout at the tested tip of `origin/development` with
the GitHub CLI signed in. Replace `MAJOR.MINOR.PATCH` with the next website
version.

```sh
scripts/prepare-release.sh MAJOR.MINOR.PATCH
```

The script creates a release branch, merges `origin/master`, updates
`package.json` and `package-lock.json`, then pushes the branch and opens a
pull request against `master`. Review the changes and use **Create a merge
commit**. Bring production fixes back into `development` before preparing
the next release.

## Verify publication or retry

A push to `master` that increases the version in `package.json` triggers
publication. The workflow tests the site, packages the build and deploys
it using the [production environment](DEPLOYMENT.md). It checks that the
revision in the public `version.json` matches the release commit before
publishing the archive and its SHA-256 checksum on GitHub.

For the first deployment or a retry of the same version, run **Website
release** manually from `master` in GitHub Actions. If the version tag already
points to a different commit, prepare a new version instead.
