# StageXL website

Source for [stagexl.org](https://www.stagexl.org/). The site includes Dart documentation, interactive StageXL demos, and historical project pages.

## Build and preview

Install the current stable [Dart SDK](https://dart.dev/get-dart). From the repository root, run:

```sh
dart pub get
dart analyze
dart run tool/build.dart
python3 -m http.server 8080 --bind 127.0.0.1 --directory build/site
```

Open [localhost:8080](http://localhost:8080). Serve or deploy the contents of `build/site/`. Configure the host to serve `.wasm` as `application/wasm` and `.mjs` as JavaScript.

The build compiles the interactive Dart pages to WebAssembly and JavaScript and includes their static assets. Pages try Wasm first and fall back to JavaScript if the browser cannot load it. Add `?target=js` to an interactive page to test the JavaScript build. For pages with another query parameter, append `&target=js`.

Edit documentation under `web/docs/` and demos under `lib/demos/` or `lib/runtimes/`. The build fills code tabs from these Dart sources. The Flump and Flash pages preserve historical material.

## Preview from PhpStorm

If your PHP built-in server serves `web/` as its document root, generate the preview files with:

```sh
dart pub get
dart run tool/build.dart --preview
```

Open [Getting Started on port 8084](http://localhost:8084/docs/getting-started.html) with the server running. The command writes `web/_generated/` and leaves the HTML and Dart sources intact. Run it again after editing Dart. Use the regular build for deployment.
