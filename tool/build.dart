import 'dart:convert';
import 'dart:io';

const _entries = [
  'stagexl_demos',
  'stagexl_docs',
  'stagexl_runtimes',
  'docs/first_stage',
  'games/escape/index',
  'games/supersonic/index',
];
const _generated = '_generated';
final _sourceBlock = RegExp(
  r'(<pre\b[^>]*\bdata-dart-source="([^"]+)"[^>]*>)</pre>',
);

Future<void> main(List<String> args) async {
  final preview = args.length == 1 && args.single == '--preview';
  if (args.isNotEmpty && !preview) {
    stderr.writeln('Usage: dart run tool/build.dart [--preview]');
    exitCode = 64;
    return;
  }

  final build = Directory('build')..createSync();
  final staging = await build.createTemp('site-');
  try {
    final generated = Directory('${staging.path}/$_generated');
    _prepareSite(staging, generated, preview: preview);
    for (final entry in _entries) {
      final output = '${generated.path}/$entry';
      File('$output.wasm').parent.createSync(recursive: true);
      await _compile('js', entry, '$output.dart.js');
      await _compile('wasm', entry, '$output.wasm');
    }

    final destination = Directory(preview ? 'web/$_generated' : 'build/site');
    if (destination.existsSync()) destination.deleteSync(recursive: true);
    (preview ? generated : staging).renameSync(destination.path);
    stdout.writeln(
      'Built ${preview ? 'preview assets' : 'the site'} in ${destination.path}',
    );
  } finally {
    if (staging.existsSync()) staging.deleteSync(recursive: true);
  }
}

void _prepareSite(
  Directory staging,
  Directory generated, {
  required bool preview,
}) {
  final sourceDirectory = Directory('web');
  final snippets = <String, String>{};
  for (final entity in sourceDirectory.listSync(recursive: true)) {
    if (entity is! File) continue;
    final path = entity.path.substring(sourceDirectory.path.length + 1);
    if (path.startsWith('$_generated/') ||
        path.endsWith('.dart') ||
        path.endsWith('.dart.js') ||
        path.endsWith('.js.map') ||
        path.endsWith('.js.deps')) {
      continue;
    }

    if (path.endsWith('.html')) {
      final html = entity.readAsStringSync().replaceAllMapped(_sourceBlock, (
        match,
      ) {
        final sourcePath = match[2]!;
        final source = snippets.putIfAbsent(
          sourcePath,
          () => File(sourcePath).readAsStringSync(),
        );
        if (preview) return match[0]!;
        final escaped = const HtmlEscape(
          HtmlEscapeMode.element,
        ).convert(source);
        return '${match[1]}$escaped</pre>';
      });
      if (!preview) _write('${staging.path}/$path', html);
    } else if (!preview) {
      final file = File('${staging.path}/$path')..createSync(recursive: true);
      entity.copySync(file.path);
    }
  }

  if (!preview) return;
  for (final MapEntry(key: path, value: source) in snippets.entries) {
    _write('${generated.path}/sources/$path.txt', source);
  }
}

void _write(String path, String content) {
  final file = File(path)..createSync(recursive: true);
  file.writeAsStringSync(content);
}

Future<void> _compile(String target, String entry, String output) async {
  final result = await Process.run(Platform.resolvedExecutable, [
    'compile',
    target,
    '-O2',
    '--no-source-maps',
    'web/$entry.dart',
    '-o',
    output,
  ]);
  stdout.write(result.stdout);
  stderr.write(result.stderr);
  if (result.exitCode != 0) {
    throw StateError('Could not compile $entry to $target.');
  }
}
