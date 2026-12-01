part of '../stagexl_demos.dart';

class MaskingDemo extends DisplayObjectContainer {
  Juggler _juggler = stage.juggler;
  Random _random = Random();

  MaskingDemo() {
    // build a field of flowers

    var flowerField = Sprite()
      ..pivotX = 470
      ..pivotY = 250
      ..x = 470
      ..y = 250
      ..addTo(this);

    for (int i = 0; i < 150; i++) {
      var f = 1 + _random.nextInt(3);
      var bitmapData = resourceManager.getBitmapData('flower$f');
      var bitmap = Bitmap(bitmapData)
        ..pivotX = 64
        ..pivotY = 64
        ..x = 64 + _random.nextInt(940 - 128)
        ..y = 64 + _random.nextInt(500 - 128)
        ..addTo(flowerField);

      _juggler.addTween(bitmap, 600, Transition.linear)
        ..animate.rotation.to(pi * 60.0);
    }

    // define three different masks

    var starPath = <Point>[];

    for (int i = 0; i < 6; i++) {
      num a1 = (i * 60) * pi / 180;
      num a2 = (i * 60 + 30) * pi / 180;
      starPath.add(Point(470 + 200 * cos(a1), 250 + 200 * sin(a1)));
      starPath.add(Point(470 + 100 * cos(a2), 250 + 100 * sin(a2)));
    }

    var rectangleMask = Mask.rectangle(100, 100, 740, 300);
    var circleMask = Mask.circle(470, 250, 200);
    var customMask = Mask.custom(starPath);

    // add html-button event listeners

    web.document
        .querySelector('#mask-none')!
        .onClick
        .listen((e) => flowerField.mask = null);
    web.document
        .querySelector('#mask-rectangle')!
        .onClick
        .listen((e) => flowerField.mask = rectangleMask);
    web.document
        .querySelector('#mask-circle')!
        .onClick
        .listen((e) => flowerField.mask = circleMask);
    web.document
        .querySelector('#mask-custom')!
        .onClick
        .listen((e) => flowerField.mask = customMask);
    web.document.querySelector('#mask-spin')!.onClick.listen((e) {
      _juggler.addTween(flowerField, 2.0, Transition.easeInOutBack)
        ..animate.rotation.to(pi * 4.0)
        ..onComplete = () => flowerField.rotation = 0.0;
    });
  }
}
