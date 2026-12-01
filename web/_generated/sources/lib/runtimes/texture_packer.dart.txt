part of '../stagexl_runtimes.dart';

class TexturePackerDemo extends DisplayObjectContainer {
  final _textureAtlas = resourceManager.getTextureAtlas('levelUp');

  TexturePackerDemo() {
    _showLevelupAnimation();

    BitmapData.load('images/LevelupTextureAtlas.png').then((bitmapData) {
      Bitmap bitmap = Bitmap(bitmapData);
      bitmap.x = 70;
      bitmap.y = 40;
      addChild(bitmap);
    });
  }

  _showLevelupAnimation() {
    num offset = 330;
    for (var i = 0; i < 7; i++) {
      var bitmapData = _textureAtlas.getBitmapData('LevelUp${i}');
      var bitmap = Bitmap(bitmapData)
        ..pivotX = bitmapData.width / 2
        ..pivotY = bitmapData.height / 2
        ..x = offset + bitmapData.width / 2
        ..y = 150
        ..scaleX = 0.0
        ..scaleY = 0.0
        ..addTo(this);

      stage.juggler.addTween(bitmap, 2.0, Transition.easeOutElastic)
        ..animate.scaleX.to(1.0)
        ..animate.scaleY.to(1.0)
        ..delay = i * 0.05;

      stage.juggler.addTween(bitmap, 0.4, Transition.linear)
        ..animate.scaleX.to(0.0)
        ..animate.scaleY.to(0.0)
        ..delay = 2.0
        ..onComplete = () => bitmap.removeFromParent();

      offset = offset + 5 + bitmapData.width;
    }

    stage.juggler.delayCall(() => _showLevelupAnimation(), 3.0);
  }
}
