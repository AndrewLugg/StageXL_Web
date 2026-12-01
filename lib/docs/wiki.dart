part of '../stagexl_docs.dart';

Future<void> mainWiki() async {
  final article = Uri.base.queryParameters['article'];
  if (article == null) return;

  final content = web.document.querySelector('#wikiMarkdown')!;
  const articles = {
    'introduction',
    'juggler',
    'graphics',
    'stagescale',
    'performance',
  };
  web.document.querySelector('#wikiIndex')!.setAttribute('hidden', '');
  web.document.querySelector('#wikiContent')!.removeAttribute('hidden');

  if (!articles.contains(article)) {
    content.textContent = 'This article could not be found.';
    return;
  }

  try {
    final response = await http.get(Uri.base.resolve('wiki/$article.md'));
    if (response.statusCode != 200) {
      content.textContent = 'This article could not be loaded.';
      return;
    }
    // The article names above refer to Markdown shipped with the site.
    final articleHtml = markdown.markdownToHtml(response.body);
    content.innerHTML = articleHtml
        .replaceAll('<pre>', '<pre class="prettyprint">')
        .toJS;
    web.document.body!.appendChild(
      web.HTMLScriptElement()
        ..src = '../assets/prettify/run_prettify.js?lang=dart',
    );
  } on http.ClientException {
    content.textContent = 'This article could not be loaded.';
  }
}
