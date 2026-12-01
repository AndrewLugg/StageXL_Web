# Rendering static and animated layers

If a game has a mostly static background, you can put it on a separate canvas. A stage in `StageRenderMode.AUTO_INVALID` redraws when you invalidate it. A foreground stage in `StageRenderMode.AUTO` redraws on every frame.

```html
<div style="display: grid; width: fit-content">
  <canvas id="bg" width="800" height="600" style="grid-area: 1 / 1"></canvas>
  <canvas id="fg" width="800" height="600" style="grid-area: 1 / 1"></canvas>
</div>
```

```dart
import 'package:stagexl/stagexl.dart';
import 'package:web/web.dart' as web;

void main() {
  final backgroundCanvas =
      web.document.querySelector('#bg') as web.HTMLCanvasElement;
  final foregroundCanvas =
      web.document.querySelector('#fg') as web.HTMLCanvasElement;
  final background = Stage(backgroundCanvas,
    options: StageOptions()..stageRenderMode = StageRenderMode.AUTO_INVALID,
  );
  final foreground = Stage(foregroundCanvas,
    options: StageOptions()
      ..transparent = true
      ..backgroundColor = Color.Transparent,
  );

  // Add static content to background and moving objects to foreground.
  RenderLoop()
    ..addStage(background)
    ..addStage(foreground);

  // Call this again whenever the background changes.
  background.invalidate();
}
```

Use the [performance demo](../demos/performance.html) to compare the Wasm and JavaScript builds on your device.
