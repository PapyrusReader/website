# Papyrus website

[papyrus-reader.com](https://papyrus-reader.com) is the home of the
[Papyrus ebook reader](https://github.com/PapyrusReader/client). This repository
contains the static site where readers can explore the app, download a release
and check service status.

## Run locally

The site runs locally with Node.js 22 and npm, so you can preview changes
without starting the Papyrus app or its backend.

```sh
git clone https://github.com/PapyrusReader/website.git
cd website
npm ci
npm run dev
```

Open [localhost:8090](http://localhost:8090) or use the address printed in the
terminal if that port is busy. The server reads HTML and JavaScript directly
from the repository, and Sass recompiles the styles whenever you save a file
in `scss/`. Refresh the browser to see your changes.

Press `Ctrl+C` to stop the server. Next time, run `npm run dev` from the
repository root.

## Test and build

Before opening a pull request against `development`, run the JavaScript tests
and build the static site.

```sh
npm test
npm run build
```

Each production build replaces the contents of `build/`, so make changes in
the source files.

## Maintainer guides

- [Editing site content, screenshots and download links](docs/CONTENT.md)
- [Testing and publishing a website release](docs/RELEASING.md)
- [Setting up the production server, monitoring and rollback](docs/DEPLOYMENT.md)
