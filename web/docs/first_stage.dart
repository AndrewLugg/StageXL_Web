import 'package:stagexl/stagexl.dart';
import 'package:web/web.dart' as web;

void main() {
  final canvas = web.document.querySelector('#stage') as web.HTMLCanvasElement;
  final stage = Stage(canvas, width: 320, height: 180);
  RenderLoop()..addStage(stage);

  final circle = Shape();
  circle.graphics
    ..circle(160, 90, 50)
    ..fillColor(Color.Red);
  stage.addChild(circle);
}
