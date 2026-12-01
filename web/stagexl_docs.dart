import 'package:stagexl_web/stagexl_docs.dart';

void main() {
  switch (Uri.base.pathSegments.lastOrNull) {
    case 'transitions.html':
      mainTransitions();
    case 'wiki-articles.html':
      mainWiki();
  }
}
