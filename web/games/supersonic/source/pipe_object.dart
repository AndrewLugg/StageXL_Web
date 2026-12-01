part of supersonic;

class PipeObject extends Sprite {
  Bitmap? _bitmap;
  Shape? _shape;
  late Sprite _blood;

  late Vector3D position;

  num continued = -1;
  num rotStep = 0;
  num sf = 1;

  bool isBarrier = false;
  bool isFinish = false;
  bool isCountdown = false;
  bool isStart = false;

  int countDownId = 0;
  int testObjectId = 0;

  num originalZ = 0;

  PipeObject(Bitmap? bitmap) {
    _blood = Sprite();
    addChild(_blood);

    this.bitmap = bitmap;
    if (this.bitmap == null) return;
    x = 100000;
  }

  set bitmap(Bitmap? b) {
    _bitmap?.removeFromParent();
    _shape?.removeFromParent();

    _bitmap = null;
    _shape = null;

    if (b != null) {
      _bitmap = b;
      b.pivotX = MissileGameEngine.ASSET_SIDELENGTH / 2;
      b.pivotY = MissileGameEngine.ASSET_SIDELENGTH / 2;
      addChild(b);
    } else {
      final shape = _shape = Shape();
      addChild(shape);
    }

    addChild(_blood);
  }

  Bitmap? get bitmap => _bitmap;

  void setScale(num sf) {
    this.sf = sf;
    if (_shape case final shape?) {
      shape.graphics.clear();
      shape.graphics.beginPath();
      shape.graphics.circle(0, 0, MissileGameEngine.ASSET_SIDELENGTH / 2 * sf);
      shape.graphics.closePath();
      shape.graphics.strokeColor(0xff999999, 1);
    }

    if (_bitmap case final bitmap?) {
      bitmap.scaleX = bitmap.scaleY = sf;
    }

    _blood.scaleX = _blood.scaleY = sf;
  }

  bool hitTest(Point localPoint) {
    final bitmap = _bitmap;
    final data = bitmap?.bitmapData;
    if (bitmap == null || data == null) return false;

    var localPointInBitmap = localToGlobal(localPoint);
    localPointInBitmap = bitmap.globalToLocal(localPointInBitmap);

    var color = data.getPixel32(
      localPointInBitmap.x.toInt(),
      localPointInBitmap.y.toInt(),
    );
    var alpha = (color >> 24) & 0xFF;
    var hit = false;

    if (alpha > 0) {
      hit = true;
      var bloodBitmap = Bitmap(
        resourceManager.getTextureAtlas('items').getBitmapData('blood'),
      );
      bloodBitmap.pivotX = 50;
      bloodBitmap.pivotY = 50;
      bloodBitmap.x =
          localPointInBitmap.x - MissileGameEngine.ASSET_SIDELENGTH / 2;
      bloodBitmap.y =
          localPointInBitmap.y - MissileGameEngine.ASSET_SIDELENGTH / 2;
      _blood.addChild(bloodBitmap);
    }

    return hit;
  }
}
