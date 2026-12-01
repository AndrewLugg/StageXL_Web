part of escape;

class Alarm extends Sprite {
  late ResourceManager _resourceManager;
  late Juggler _juggler;

  late List<BitmapData> _alarmBitmapDatas;
  late Bitmap _alarmBitmap;

  late Sound _warning;
  SoundChannel? _warningChannel;
  Translation? _translation;

  //--------------------------------------------------------------------------------------------

  Alarm(ResourceManager resourceManager, Juggler juggler) {
    _resourceManager = resourceManager;
    _juggler = juggler;

    _alarmBitmapDatas = Grafix.getAlarms(_resourceManager);
    _alarmBitmap = Bitmap(_alarmBitmapDatas[0]);

    _warning = _resourceManager.getSound('Warning');
    _warningChannel = null;

    addChild(_alarmBitmap);
  }

  //--------------------------------------------------------------------------------------------

  void start() {
    _warningChannel = _warning.play();
    if (_translation case final animation?) _juggler.remove(animation);
    final translation = _translation = Translation(
      0,
      80,
      9.0,
      Transition.linear,
    );

    translation.onUpdate = (value) {
      var frame = value.toInt() % 8;
      _alarmBitmap.bitmapData =
          _alarmBitmapDatas[(frame <= 4) ? frame + 1 : 8 - frame];
    };

    _juggler.add(translation);
  }

  void stop() {
    if (_warningChannel != null) {
      _warningChannel?.stop();
      _warningChannel = null;
    }

    if (_translation case final animation?) _juggler.remove(animation);
    _alarmBitmap.bitmapData = _alarmBitmapDatas[0];
  }
}
