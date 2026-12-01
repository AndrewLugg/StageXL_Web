part of escape;

class Head extends Sprite {
  late ResourceManager _resourceManager;
  late Juggler _juggler;

  late List<BitmapData> _headBitmapDatas;
  late Bitmap _headBitmap;

  Translation? _nodTranslation;

  //--------------------------------------------------------------------------------------------

  Head(ResourceManager resourceManager, Juggler juggler) {
    _resourceManager = resourceManager;
    _juggler = juggler;
    _headBitmapDatas = Grafix.getHeads(_resourceManager);

    _headBitmap = Bitmap(_headBitmapDatas[0]);
    _headBitmap.x = -_headBitmap.width / 2;
    _headBitmap.y = -_headBitmap.height / 2;

    addChild(_headBitmap);

    _nodTranslation = null;
  }

  //--------------------------------------------------------------------------------------------

  void nod(int count) {
    if (_nodTranslation case final animation?) _juggler.remove(animation);

    final translation = _nodTranslation = Translation(
      0,
      count,
      0.5 * count,
      Transition.linear,
    );

    translation.onUpdate = (value) {
      var frame = ((value * _headBitmapDatas.length) % _headBitmapDatas.length)
          .toInt();
      _headBitmap.bitmapData = _headBitmapDatas[frame];
      _headBitmap.y =
          math.sin(value * 2 * math.pi) * 3 - _headBitmap.height / 2;
    };

    _juggler.add(translation);
  }

  void nodStop() {
    if (_nodTranslation case final animation?) _juggler.remove(animation);
    _headBitmap.bitmapData = _headBitmapDatas[0];
  }
}
