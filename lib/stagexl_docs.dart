library;

import 'dart:js_interop';

import 'package:http/http.dart' as http;
import 'package:markdown/markdown.dart' as markdown;
import 'package:stagexl/stagexl.dart';
import 'package:web/web.dart' as web;

part 'docs/transitions.dart';
part 'docs/wiki.dart';

void mainTransitions() {
  web.document
      .querySelector('#transitions')!
      .appendChild(TransitionDemo().getTransitionDiv());
}
