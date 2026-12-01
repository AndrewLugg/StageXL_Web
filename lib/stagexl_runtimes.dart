library;

import 'dart:convert';
import 'package:web/web.dart' as web;
import 'package:stagexl/stagexl.dart';
import 'package:stagexl_particle/stagexl_particle.dart';

part 'runtimes/texture_packer.dart';
part 'runtimes/particle_emitter.dart';

late final Stage stage;
final resourceManager = ResourceManager();

void _startStage(RenderEngine engine) {
  final canvas = web.document.querySelector('#stage') as web.HTMLCanvasElement;
  stage = Stage(
    canvas,
    options: StageOptions()
      ..maxPixelRatio = 1
      ..renderEngine = engine,
  );
  RenderLoop().addStage(stage);
}

void mainTexturePacker() {
  BitmapData.defaultLoadOptions.webp = true;
  _startStage(RenderEngine.WebGL);

  resourceManager
    ..addTextureAtlas(
      'levelUp',
      'images/LevelupTextureAtlas.json',
      TextureAtlasFormat.JSONARRAY,
    )
    ..load().then((_) => stage.addChild(TexturePackerDemo()));
}

void mainParticleEmitter() {
  // The particle package's WebGL renderer casts its matrix in a way that
  // fails under dart2wasm. Use its Canvas2D renderer for this target.
  const wasm = bool.fromEnvironment('dart.tool.dart2wasm');
  _startStage(wasm ? RenderEngine.Canvas2D : RenderEngine.WebGL);
  stage.addChild(ParticleEmitterDemo());
}
