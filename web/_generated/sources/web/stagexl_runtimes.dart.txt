import 'package:stagexl_web/stagexl_runtimes.dart';

void main() {
  switch (Uri.base.pathSegments.lastOrNull) {
    case 'texture_packer.html':
      mainTexturePacker();
    case 'particle_emitter.html':
      mainParticleEmitter();
  }
}
