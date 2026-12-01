part of '../stagexl_demos.dart';

class TweenerDemo extends DisplayObjectContainer {
  final _circle = Shape()..y = 100;

  TweenerDemo() {
    _circle.graphics
      ..circle(0, 0, 30)
      ..fillColor(Color.Blue);
    addChild(_circle);

    web.document.querySelector('#replay')!.onClick.listen((_) => play());
    play();
  }

  void play() {
    final juggler = stage.juggler;
    juggler.removeTweens(_circle);
    _circle.x = 60;
    juggler.addTween(_circle, 2, Transition.easeOutBounce).animate.x.to(620);
  }
}
