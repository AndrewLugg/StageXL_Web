part of '../stagexl_docs.dart';

class TransitionDemo {
  static const _transitionFunctions = <(String, TransitionFunction)>[
    ('linear', Transition.linear),
    ('sine', Transition.sine),
    ('cosine', Transition.cosine),
    ('random', Transition.random),

    ('easeInQuadratic', Transition.easeInQuadratic),
    ('easeOutQuadratic', Transition.easeOutQuadratic),
    ('easeInOutQuadratic', Transition.easeInOutQuadratic),
    ('easeOutInQuadratic', Transition.easeOutInQuadratic),

    ('easeInCubic', Transition.easeInCubic),
    ('easeOutCubic', Transition.easeOutCubic),
    ('easeInOutCubic', Transition.easeInOutCubic),
    ('easeOutInCubic', Transition.easeOutInCubic),

    ('easeInQuartic', Transition.easeInQuartic),
    ('easeOutQuartic', Transition.easeOutQuartic),
    ('easeInOutQuartic', Transition.easeInOutQuartic),
    ('easeOutInQuartic', Transition.easeOutInQuartic),

    ('easeInQuintic', Transition.easeInQuintic),
    ('easeOutQuintic', Transition.easeOutQuintic),
    ('easeInOutQuintic', Transition.easeInOutQuintic),
    ('easeOutInQuintic', Transition.easeOutInQuintic),

    ('easeInCircular', Transition.easeInCircular),
    ('easeOutCircular', Transition.easeOutCircular),
    ('easeInOutCircular', Transition.easeInOutCircular),
    ('easeOutInCircular', Transition.easeOutInCircular),

    ('easeInSine', Transition.easeInSine),
    ('easeOutSine', Transition.easeOutSine),
    ('easeInOutSine', Transition.easeInOutSine),
    ('easeOutInSine', Transition.easeOutInSine),

    ('easeInExponential', Transition.easeInExponential),
    ('easeOutExponential', Transition.easeOutExponential),
    ('easeInOutExponential', Transition.easeInOutExponential),
    ('easeOutInExponential', Transition.easeOutInExponential),

    ('easeInBack', Transition.easeInBack),
    ('easeOutBack', Transition.easeOutBack),
    ('easeInOutBack', Transition.easeInOutBack),
    ('easeOutInBack', Transition.easeOutInBack),

    ('easeInElastic', Transition.easeInElastic),
    ('easeOutElastic', Transition.easeOutElastic),
    ('easeInOutElastic', Transition.easeInOutElastic),
    ('easeOutInElastic', Transition.easeOutInElastic),

    ('easeInBounce', Transition.easeInBounce),
    ('easeOutBounce', Transition.easeOutBounce),
    ('easeInOutBounce', Transition.easeInOutBounce),
    ('easeOutInBounce', Transition.easeOutInBounce),
  ];

  web.HTMLDivElement getTransitionDiv() {
    var transitionDivElement = web.HTMLDivElement();

    for (int i = 0; i < _transitionFunctions.length ~/ 4; i++) {
      var rowDiv = web.HTMLDivElement();
      rowDiv.classList.add("row");
      transitionDivElement.appendChild(rowDiv);

      for (int j = 0; j < 4; j++) {
        final (name, transition) = _transitionFunctions[i * 4 + j];

        var cellDiv = _drawTransition(name, transition);
        rowDiv.appendChild(cellDiv);
      }
    }

    return transitionDivElement;
  }

  web.HTMLDivElement _drawTransition(
    String name,
    TransitionFunction transitionFunction,
  ) {
    var div = web.HTMLDivElement();
    div.classList.add("span3");
    div.style.height = "130px";

    var canvasElement = web.HTMLCanvasElement()
      ..width = 200
      ..height = 140;
    canvasElement.style.position = "absolute";
    canvasElement.style.zIndex = "1";
    div.appendChild(canvasElement);

    var headline = web.HTMLDivElement();
    headline.textContent = name;
    headline.style.position = "relative";
    headline.style.zIndex = "2";
    headline.style.top = "6px";
    div.appendChild(headline);

    var stage = Stage(
      canvasElement,
      width: 200,
      height: 140,
      options: StageOptions()..renderEngine = RenderEngine.Canvas2D,
    );
    var shape = Shape();
    var graphics = shape.graphics;

    graphics.beginPath();
    graphics.moveTo(0.5, 30.5);
    graphics.lineTo(199.5, 30.5);
    graphics.lineTo(199.5, 109.5);
    graphics.lineTo(0.5, 109.5);
    graphics.closePath();

    graphics.strokeColor(0xFF000000);
    graphics.fillColor(0xFFDFDFDF);

    graphics.beginPath();
    graphics.moveTo(0.5, 109.5);

    for (int i = 0; i <= 199; i++) {
      var ratio = i / 199.0;
      var x = 0.5 + ratio * 199.0;
      var y = 109.5 - 79.0 * transitionFunction(ratio);
      graphics.lineTo(x, y);
    }

    graphics.strokeColor(0xFF0000FF, 2);

    stage.addChild(shape);
    stage.materialize(0, 0);

    return div;
  }
}
