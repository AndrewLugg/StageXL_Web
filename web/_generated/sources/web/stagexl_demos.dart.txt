import 'package:stagexl_web/stagexl_demos.dart';

void main() {
  switch (Uri.base.pathSegments.lastOrNull) {
    case 'filter.html':
      mainFilter();
    case 'masking.html':
      mainMasking();
    case 'flipbook.html':
      mainFlipbook();
    case 'performance.html':
      mainPerformance();
    case 'sound.html':
      mainSound();
    case 'text.html':
      mainText();
    case 'tweener.html':
      mainTweener();
  }
}
