# Introducing StageXL

StageXL draws 2D graphics on a browser canvas. The [Getting Started guide](getting-started.html) shows how to create a Dart web project, add StageXL, and build the same app for JavaScript or WebAssembly.

## The display list

A `Stage` is the root of the display list and wraps an HTML canvas. Add objects directly to the stage or group them in a container such as a `Sprite`. Moving, scaling, or rotating a container also transforms its children. Among siblings, objects added later appear in front of ones added earlier.

A `BitmapData` holds pixels. A `Bitmap` makes those pixels visible in the display list, while a `Shape` draws vector paths.

![A painting made from overlapping rectangles](../assets/screenshot/example01.png)

This example uses a canvas with `id="stage"`, a width of 480, and a height of 360.

```dart
import 'package:stagexl/stagexl.dart';
import 'package:web/web.dart' as web;

void main() {
  final canvas = web.document.querySelector('#stage') as web.HTMLCanvasElement;
  final stage = Stage(canvas);
  RenderLoop().addStage(stage);

  final painting = Sprite()
    ..x = 40
    ..y = 40;
  stage.addChild(painting);

  painting.addChild(Bitmap(BitmapData(400, 300, Color.BlanchedAlmond)));

  const colors = [Color.Red, Color.Green, Color.Blue, Color.Brown];
  for (var i = 0; i < colors.length; i++) {
    final box = Bitmap(BitmapData(100, 100, colors[i]))
      ..x = 80 + i * 50
      ..y = 60 + i * 30;
    painting.addChild(box);
  }
}
```

## Events and text

Display objects expose event streams. Use `onEnterFrame` to update content with the render loop and `onMouseClick` to respond to input. The following snippet adds a clock to the stage. Click the clock to change its text color.

![A StageXL clock](../assets/screenshot/clock.png)

```dart
const colors = [Color.Black, Color.Blue, Color.Red, Color.Green];
var colorIndex = 0;

final clock = TextField()
  ..defaultTextFormat = TextFormat('Verdana', 14, colors[colorIndex])
  ..width = 240
  ..height = 24
  ..background = true
  ..backgroundColor = Color.Yellow
  ..text = DateTime.now().toString();

clock.onEnterFrame.listen((_) {
  clock.text = DateTime.now().toString();
});
clock.onMouseClick.listen((_) {
  colorIndex = (colorIndex + 1) % colors.length;
  clock.textColor = colors[colorIndex];
});
stage.addChild(clock);
```

For movement and easing, see [The Juggler](wiki-articles.html?article=juggler).

## Resource loading

Register assets with a `ResourceManager`, await `load()`, and look up each asset by name. For example, put the site demo's `Sun.png` under your app's `web/images/` directory and run this code in an async function with access to the stage.

```dart
final resources = ResourceManager()
  ..addBitmapData('sun', 'images/Sun.png');
await resources.load();

final sun = Bitmap(resources.getBitmapData('sun'))
  ..x = 24
  ..y = 24;
stage.addChild(sun);
```

For more examples, see the [StageXL samples](https://github.com/bp74/StageXL_Samples) and [package API reference](https://pub.dev/documentation/stagexl/latest/stagexl/).
