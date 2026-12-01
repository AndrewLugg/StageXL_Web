part of '../stagexl_demos.dart';

class FlyingFlag extends Bitmap implements Animatable {
  num vx, vy;

  FlyingFlag(BitmapData bitmapData, this.vx, this.vy) : super(bitmapData) {
    this.pivotX = bitmapData.width / 2;
    this.pivotY = bitmapData.height / 2;
  }

  bool advanceTime(num time) {
    var tx = x + vx * time;
    var ty = y + vy * time;
    if (tx > 910 || tx < 30)
      vx = -vx;
    else
      x = tx;
    if (ty > 470 || ty < 30)
      vy = -vy;
    else
      y = ty;
    return true;
  }
}

//-----------------------------------------------------------------------------------
//-----------------------------------------------------------------------------------

class PerformanceDemo extends DisplayObjectContainer {
  PerformanceDemo() {
    const wasm = bool.fromEnvironment('dart.tool.dart2wasm');
    web.document.querySelector('#dartTarget')!.textContent = wasm
        ? 'Running as WebAssembly'
        : 'Running as JavaScript';

    // Start with 500 flags.
    _addFlags(500);

    // add html-button event listeners
    web.document
        .querySelector('#minus100')!
        .onClick
        .listen((e) => _removeFlags(100));
    web.document
        .querySelector('#plus100')!
        .onClick
        .listen((e) => _addFlags(100));

    // add event listener for EnterFrame (fps meter)
    this.onEnterFrame.listen(_onEnterFrame);
  }

  //---------------------------------------------------------------------------------

  num? _fpsAverage;

  void _onEnterFrame(EnterFrameEvent event) {
    if (event.passedTime <= 0) return;
    final fps = 1 / event.passedTime;
    final average = 0.05 * fps + 0.95 * (_fpsAverage ?? fps);
    _fpsAverage = average;
    web.document.querySelector('#fpsMeter')!.textContent =
        'fps: ${average.round()}';
  }

  //---------------------------------------------------------------------------------

  _addFlags(int amount) {
    var random = Random();
    var textureAtlas = resourceManager.getTextureAtlas('flags');
    var flagNames = textureAtlas.frameNames;

    while (--amount >= 0) {
      var flagName = flagNames[random.nextInt(flagNames.length)];
      var flagBitmapData = textureAtlas.getBitmapData(flagName);

      var flyingFlag = FlyingFlag(
        flagBitmapData,
        random.nextInt(200) - 100,
        random.nextInt(200) - 100,
      );
      flyingFlag.x = 30 + random.nextInt(940 - 60);
      flyingFlag.y = 30 + random.nextInt(500 - 60);
      addChild(flyingFlag);

      stage.juggler.add(flyingFlag);
    }

    web.document.querySelector('#flagCounter')!.textContent =
        'Flags: ${numChildren}';
  }

  //---------------------------------------------------------------------------------

  _removeFlags(int amount) {
    while (--amount >= 0 && numChildren > 0) {
      var displayObject = getChildAt(0) as FlyingFlag;
      displayObject.removeFromParent();
      stage.juggler.remove(displayObject);
    }

    web.document.querySelector('#flagCounter')!.textContent =
        'Flags: ${numChildren}';
  }
}
