// Compiles a dart2wasm-generated main module from `source` which can then
// be instantiated via the `instantiate` method.
//
// `source` needs to be a `Response` object (or promise thereof) e.g. created
// via the `fetch()` JS API.
export async function compileStreaming(source) {
  const builtins = {builtins: ['js-string']};
  return new CompiledApp(
      await WebAssembly.compileStreaming(source, builtins), builtins);
}

// Compiles a dart2wasm-generated wasm module from `bytes` which is then
// instantiable via the `instantiate` method.
export async function compile(bytes) {
  const builtins = {builtins: ['js-string']};
  return new CompiledApp(await WebAssembly.compile(bytes, builtins), builtins);
}

class CompiledApp {
  constructor(module, builtins) {
    this.module = module;
    this.builtins = builtins;
  }

  // The second argument is an options object containing:
  // `loadDeferredModules` is a JS function that takes an array of module names
  //   matching wasm files produced by the dart2wasm compiler. It also takes a
  //   callback that should be invoked for each loaded module with 2 arguments:
  //   (1) the module name, (2) the loaded module in a format supported by
  //   `WebAssembly.compile` or `WebAssembly.compileStreaming`. The callback
  //   returns a Promise that resolves when the module is instantiated.
  //   loadDeferredModules should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  // `loadDeferredId` is a JS function that takes load ID produced by the
  //   compiler when the `use-load-ids` option is passed. Each load ID maps to
  //   one or more wasm files as specified in the emitted JSON file. It also
  //   takes a callback that should be invoked for each loaded module with 2
  //   arguments: (1) the module name, (2) the loaded module in a format
  //   supported by `WebAssembly.compile` or `WebAssembly.compileStreaming`.
  //   The callback returns a Promise that resolves when the module is
  //   instantiated.
  //   loadDeferredId should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  async instantiate(additionalImports, {loadDeferredModules, loadDeferredId} = {}) {
    let dartInstance;

    // Prints to the console
    function printToConsole(value) {
      if (typeof dartPrint == "function") {
        dartPrint(value);
        return;
      }
      if (typeof console == "object" && typeof console.log != "undefined") {
        console.log(value);
        return;
      }
      if (typeof print == "function") {
        print(value);
        return;
      }

      throw "Unable to print message: " + value;
    }

    // A special symbol attached to functions that wrap Dart functions.
    const jsWrappedDartFunctionSymbol = Symbol("JSWrappedDartFunction");

    function finalizeWrapper(dartFunction, wrapped) {
      wrapped.dartFunction = dartFunction;
      wrapped[jsWrappedDartFunctionSymbol] = true;
      return wrapped;
    }

    // Imports
    const dart2wasm = {
            AB: x0 => x0.cancelable,
      AC: (o, start, length) => new Float32Array(o.buffer, o.byteOffset + start, length),
      AD: (o0, o1, o2, o3) => [o0, o1, o2, o3],
      AE: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int8Array) return 1;
        return 2;
      },
      AF: x0 => x0.width,
      AG: (x0,x1) => x0.createTextNode(x1),
      B: s => printToConsole(s),
      BB: x0 => new TouchEvent(x0),
      BC: Function.prototype.call.bind(DataView.prototype.getFloat32),
      BD: (x0,x1,x2) => { x0[x1] = x2 },
      BE: (x0,x1) => x0.test(x1),
      BF: (x0,x1) => { x0.outline = x1 },
      BG: (o, p, r) => o.replace(p, () => r),
      C: Function.prototype.call.bind(Number.prototype.toString),
      CB: x0 => x0.deltaY,
      CC: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float32Array) return 1;
        return 2;
      },
      CD: x0 => new Uint8Array(x0),
      CE: (decoder, codeUnits) => decoder.decode(codeUnits),
      CF: x0 => x0.outline,
      CG: (o, p, r) => o.replaceAll(p, () => r),
      D: Function.prototype.call.bind(BigInt.prototype.toString),
      DB: x0 => x0.deltaX,
      DC: x0 => new Int16Array(x0),
      DD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI8ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      DE: () => new TextDecoder("utf-8", {fatal: true}),
      DF: x0 => x0.style,
      DG: (x0,x1) => { x0.id = x1 },
      E: (exn) => {
        let stackString = exn.toString();
        let frames = stackString.split('\n');
        let drop = 4;
        if (frames[0].startsWith('Error')) {
            drop += 1;
        }
        return frames.slice(drop).join('\n');
      },
      EB: x0 => x0.shiftKey,
      EC: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI16ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      ED: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint8Array) return 1;
        return 2;
      },
      EE: () => new TextDecoder("utf-8", {fatal: false}),
      EF: (x0,x1) => { x0.tabIndex = x1 },
      EG: (x0,x1) => x0.canPlayType(x1),
      F: () => new Error().stack,
      FB: x0 => x0.ctrlKey,
      FC: o => o instanceof Int16Array,
      FD: () => globalThis.window,
      FE: s => s.toUpperCase(),
      FF: x0 => x0.tabIndex,
      FG: x0 => x0.userAgent,
      G: s => JSON.stringify(s),
      GB: x0 => x0.altKey,
      GC: Function.prototype.call.bind(DataView.prototype.setInt16),
      GD: x0 => x0.abort(),
      GE: (o, p) => p in o,
      GF: () => typeof dartUseDateNowForTicks !== "undefined",
      GG: x0 => x0.navigator,
      H: Function.prototype.call.bind(Number.prototype.toString),
      HB: x0 => x0.clientY,
      HC: (o, start, length) => new Int16Array(o.buffer, o.byteOffset + start, length),
      HD: o => o.buffer,
      HE: (d, digits) => d.toFixed(digits),
      HF: () => Date.now(),
      HG: x0 => x0.createGain(),
      I: Function.prototype.call.bind(String.prototype.indexOf),
      IB: x0 => x0.clientX,
      IC: Function.prototype.call.bind(DataView.prototype.getInt16),
      ID: (b, o) => new DataView(b, o),
      IE: s => {
        if (!/^\s*[+-]?(?:Infinity|NaN|(?:\.\d+|\d+(?:\.\d*)?)(?:[eE][+-]?\d+)?)\s*$/.test(s)) {
          return NaN;
        }
        return parseFloat(s);
      },
      IF: () => 1000 * performance.now(),
      IG: (x0,x1) => x0.connect(x1),
      J: (s, p, i) => s.lastIndexOf(p, i),
      JB: x0 => x0.dataTransfer,
      JC: x0 => x0.height,
      JD: (b, o, l) => new DataView(b, o, l),
      JE: s => s.trim(),
      JF: (x0,x1,x2,x3) => x0.stencilOp(x1,x2,x3),
      JG: x0 => x0.destination,
      K: (exn) => {
        if (exn instanceof Error) {
          return exn.stack;
        } else {
          return null;
        }
      },
      KB: (o, c) => o instanceof c,
      KC: x0 => x0.width,
      KD: () => new AbortController(),
      KE: (x0,x1) => { x0.globalAlpha = x1 },
      KF: x0 => x0.restore(),
      KG: () => new AudioContext(),
      L: o => o === undefined,
      LB: (o, p) => o[p],
      LC: (x0,x1) => { x0.src = x1 },
      LD: (x0,x1,x2,x3,x4,x5) => ({method: x0,headers: x1,body: x2,credentials: x3,redirect: x4,signal: x5}),
      LE: (x0,x1) => { x0.globalCompositeOperation = x1 },
      LF: (x0,x1) => x0.blendEquation(x1),
      LG: x0 => x0.pause(),
      M: o => String(o),
      MB: () => globalThis,
      MC: x0 => x0.index,
      MD: (x0,x1) => globalThis.fetch(x0,x1),
      ME: (x0,x1,x2,x3,x4,x5,x6) => x0.setTransform(x1,x2,x3,x4,x5,x6),
      MF: x0 => x0.beginPath(),
      MG: (handle) => clearTimeout(handle),
      N: x0 => x0.random(),
      NB: (x0,x1) => x0.exec(x1),
      NC: (x0,x1) => x0[x1],
      ND: (x0,x1) => x0.get(x1),
      NE: (x0,x1,x2,x3,x4) => x0.clearRect(x1,x2,x3,x4),
      NF: (x0,x1,x2) => x0.moveTo(x1,x2),
      NG: (x0,x1) => { x0.currentTime = x1 },
      O: o => o,
      OB: x0 => x0.length,
      OC: x0 => x0.flags,
      OD: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      OE: (x0,x1,x2,x3,x4) => x0.fillRect(x1,x2,x3,x4),
      OF: (x0,x1,x2) => x0.lineTo(x1,x2),
      OG: x0 => x0.currentTime,
      P: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'number') return 1;
        return 2;
      },
      PB: (x0,x1) => { x0.lastIndex = x1 },
      PC: x0 => x0.src,
      PD: (x0,x1) => x0.forEach(x1),
      PE: (x0,x1) => { x0.fillStyle = x1 },
      PF: x0 => x0.fill(),
      PG: x0 => x0.target,
      Q: () => globalThis.Math,
      QB: (s, m) => {
        try {
          return new RegExp(s, m);
        } catch (e) {
          return String(e);
        }
      },
      QC: (x0,x1,x2,x3) => x0.removeEventListener(x1,x2,x3),
      QD: x0 => x0.name,
      QE: (x0,x1,x2) => x0.pixelStorei(x1,x2),
      QF: x0 => x0.closePath(),
      QG: x0 => x0.play(),
      R: (l, r) => l === r,
      RB: o => o instanceof RegExp,
      RC: x0 => x0.height,
      RD: x0 => x0.statusText,
      RE: (x0,x1,x2) => x0.blendFunc(x1,x2),
      RF: (x0,x1,x2,x3,x4,x5,x6) => x0.arc(x1,x2,x3,x4,x5,x6),
      RG: (ms, c) =>
      setTimeout(() => dartInstance.exports.$invokeCallback(c),ms),
      S: (x0,x1) => x0.querySelector(x1),
      SB: (string, times) => string.repeat(times),
      SC: x0 => x0.width,
      SD: x0 => x0.url,
      SE: (x0,x1,x2) => x0.bindFramebuffer(x1,x2),
      SF: x0 => x0.createFramebuffer(),
      SG: (x0,x1) => { x0.volume = x1 },
      T: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      TB: x0 => x0.dotAll,
      TC: x0 => new Blob(x0),
      TD: x0 => x0.status,
      TE: (x0,x1,x2,x3,x4) => x0.viewport(x1,x2,x3,x4),
      TF: (x0,x1,x2,x3,x4,x5) => x0.framebufferTexture2D(x1,x2,x3,x4,x5),
      TG: (x0,x1) => x0.cloneNode(x1),
      U: b => !!b,
      UB: x0 => x0.unicode,
      UC: (x0,x1) => x0.createImageBitmap(x1),
      UD: x0 => x0.getReader(),
      UE: (x0,x1,x2,x3) => x0.uniformMatrix4fv(x1,x2,x3),
      UF: (x0,x1,x2,x3,x4) => x0.framebufferRenderbuffer(x1,x2,x3,x4),
      UG: x0 => x0.readyState,
      V: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      VB: x0 => x0.ignoreCase,
      VC: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      VD: x0 => x0.read(),
      VE: (x0,x1,x2) => x0.getContext(x1,x2),
      VF: x0 => x0.createRenderbuffer(),
      VG: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      W: (c) =>
      queueMicrotask(() => dartInstance.exports.$invokeCallback(c)),
      WB: x0 => x0.multiline,
      WC: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      WD: x0 => x0.value,
      WE: (x0,x1,x2,x3,x4) => x0.colorMask(x1,x2,x3,x4),
      WF: (x0,x1,x2) => x0.bindRenderbuffer(x1,x2),
      WG: x0 => x0.duration,
      X: () => globalThis.document,
      XB: (string, token) => string.split(token),
      XC: (p, s, f) => p.then(s, (e) => f(e, e === undefined)),
      XD: x0 => x0.cancel(),
      XE: (x0,x1,x2,x3,x4) => x0.clearColor(x1,x2,x3,x4),
      XF: (x0,x1,x2,x3,x4) => x0.renderbufferStorage(x1,x2,x3,x4),
      XG: x0 => x0.load(),
      Y: x0 => x0.getBoundingClientRect(),
      YB: o => o instanceof Array,
      YC: o => typeof o === 'function' && o[jsWrappedDartFunctionSymbol] === true,
      YD: x0 => x0.done,
      YE: (x0,x1) => x0.clear(x1),
      YF: (x0,x1,x2,x3,x4,x5,x6,x7,x8,x9) => x0.drawImage(x1,x2,x3,x4,x5,x6,x7,x8,x9),
      YG: (x0,x1) => { x0.src = x1 },
      Z: (x0,x1) => { x0.height = x1 },
      ZB: (a, i) => a[i],
      ZC: f => f.dartFunction,
      ZD: x0 => x0.body,
      ZE: (x0,x1,x2,x3) => x0.stencilFunc(x1,x2,x3),
      ZF: x0 => x0.save(),
      ZG: (x0,x1) => { x0.preload = x1 },
      a: (x0,x1) => { x0.width = x1 },
      aB: (a, i, v) => a[i] = v,
      aC: Function.prototype.call.bind(DataView.prototype.setFloat64),
      aD: Function.prototype.call.bind(String.prototype.toLowerCase),
      aE: (x0,x1,x2,x3,x4) => x0.scissor(x1,x2,x3,x4),
      aF: x0 => x0.clip(),
      aG: x0 => x0.error,
      b: (x0,x1) => { x0.height = x1 },
      bB: a => a.length,
      bC: (o, start, length) => new Float64Array(o.buffer, o.byteOffset + start, length),
      bD: Object.is,
      bE: (x0,x1,x2,x3,x4,x5,x6) => x0.vertexAttribPointer(x1,x2,x3,x4,x5,x6),
      bF: (x0,x1,x2,x3,x4,x5,x6) => x0.transform(x1,x2,x3,x4,x5,x6),
      bG: x0 => x0.src,
      c: o => o,
      cB: x0 => x0.button,
      cC: Function.prototype.call.bind(DataView.prototype.getFloat64),
      cD: o => {
        if (o === null || o === undefined) return 0;
        if (typeof(o) === 'string') return 1;
        return 2;
      },
      cE: (x0,x1) => x0.useProgram(x1),
      cF: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      cG: (x0,x1) => x0.decodeAudioData(x1),
      d: (x0,x1) => { x0.width = x1 },
      dB: s => new Date(s * 1000).getTimezoneOffset() * 60,
      dC: Function.prototype.call.bind(DataView.prototype.setUint32),
      dD: x0 => x0.headers,
      dE: (x0,x1,x2) => x0.getProgramParameter(x1,x2),
      dF: (x0,x1) => x0.requestAnimationFrame(x1),
      dG: x0 => x0.createBufferSource(),
      e: x0 => x0.clientHeight,
      eB: Date.now,
      eC: (o, start, length) => new Uint32Array(o.buffer, o.byteOffset + start, length),
      eD: x0 => x0.signal,
      eE: (x0,x1,x2) => x0.getActiveUniform(x1,x2),
      eF: (x0,x1) => x0.measureText(x1),
      eG: (x0,x1,x2,x3) => x0.start(x1,x2,x3),
      f: x0 => x0.clientWidth,
      fB: (x0,x1,x2,x3) => x0.texParameteri(x1,x2,x3),
      fC: Function.prototype.call.bind(DataView.prototype.getUint32),
      fD: () => ({}),
      fE: (x0,x1,x2) => x0.getUniformLocation(x1,x2),
      fF: x0 => x0.width,
      fG: x0 => x0.currentTime,
      g: x0 => x0.top,
      gB: x0 => x0.createTexture(),
      gC: Function.prototype.call.bind(DataView.prototype.setInt32),
      gD: (o, p, v) => o[p] = v,
      gE: x0 => x0.name,
      gF: (x0,x1) => { x0.textBaseline = x1 },
      gG: (x0,x1) => { x0.loop = x1 },
      h: x0 => x0.clientTop,
      hB: (x0,x1) => x0.activeTexture(x1),
      hC: (o, start, length) => new Int32Array(o.buffer, o.byteOffset + start, length),
      hD: () => [],
      hE: (x0,x1,x2) => x0.getActiveAttrib(x1,x2),
      hF: (x0,x1) => { x0.textAlign = x1 },
      hG: (x0,x1) => { x0.buffer = x1 },
      i: x0 => x0.left,
      iB: (x0,x1,x2) => x0.bindTexture(x1,x2),
      iC: Function.prototype.call.bind(DataView.prototype.getInt32),
      iD: (a, i) => a.push(i),
      iE: (x0,x1,x2) => x0.getAttribLocation(x1,x2),
      iF: (x0,x1) => { x0.font = x1 },
      iG: (x0,x1,x2) => x0.setValueAtTime(x1,x2),
      j: x0 => x0.clientLeft,
      jB: (x0,x1) => x0.isEnabled(x1),
      jC: Function.prototype.call.bind(DataView.prototype.setUint16),
      jD: x0 => new Int8Array(x0),
      jE: (x0,x1) => x0.enableVertexAttribArray(x1),
      jF: (x0,x1) => x0.append(x1),
      jG: x0 => x0.gain,
      k: (x0,x1) => { x0.cursor = x1 },
      kB: (x0,x1) => x0.disable(x1),
      kC: (o, start, length) => new Uint16Array(o.buffer, o.byteOffset + start, length),
      kD: x0 => new Uint8ClampedArray(x0),
      kE: x0 => x0.createProgram(),
      kF: x0 => x0.remove(),
      kG: x0 => x0.duration,
      l: x0 => x0.preventDefault(),
      lB: (x0,x1,x2,x3,x4,x5,x6) => x0.texImage2D(x1,x2,x3,x4,x5,x6),
      lC: Function.prototype.call.bind(DataView.prototype.getUint16),
      lD: x0 => new Uint16Array(x0),
      lE: (x0,x1,x2) => x0.attachShader(x1,x2),
      lF: x0 => x0.offsetTop,
      lG: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof ArrayBuffer) return 1;
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
          return 2;
        }
        return 3;
      },
      m: (x0,x1) => x0.item(x1),
      mB: x0 => x0.getError(),
      mC: Function.prototype.call.bind(DataView.prototype.setUint8),
      mD: x0 => new Int32Array(x0),
      mE: (x0,x1) => x0.linkProgram(x1),
      mF: (x0,x1) => { x0.verticalAlign = x1 },
      mG: (s) => +s,
      n: x0 => x0.focus(),
      nB: (x0,x1,x2,x3,x4,x5,x6,x7,x8) => x0.texImage2D(x1,x2,x3,x4,x5,x6,x7,x8),
      nC: (o, start, length) => new Uint8ClampedArray(o.buffer, o.byteOffset + start, length),
      nD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      nE: x0 => x0.isContextLost(),
      nF: x0 => x0.body,
      nG: () => {
        return typeof process != "undefined" &&
               Object.prototype.toString.call(process) == "[object process]" &&
               process.platform == "win32"
      },
      o: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI8ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      oB: (x0,x1,x2,x3) => x0.drawImage(x1,x2,x3),
      oC: Function.prototype.call.bind(DataView.prototype.getUint8),
      oD: x0 => new Uint32Array(x0),
      oE: (x0,x1) => x0.getProgramInfoLog(x1),
      oF: (x0,x1) => { x0.display = x1 },
      oG: x0 => x0.pop(),
      p: x0 => x0.clientY,
      pB: (x0,x1) => x0.enable(x1),
      pC: (o, start, length) => new Uint8Array(o.buffer, o.byteOffset + start, length),
      pD: x0 => new Float64Array(x0),
      pE: (x0,x1) => x0.createShader(x1),
      pF: (x0,x1) => { x0.textContent = x1 },
      pG: (x0,x1,x2,x3,x4) => x0.strokeRect(x1,x2,x3,x4),
      q: x0 => x0.clientX,
      qB: (x0,x1) => x0.getContext(x1),
      qC: Function.prototype.call.bind(DataView.prototype.setInt8),
      qD: x0 => new ArrayBuffer(x0),
      qE: (x0,x1,x2) => x0.shaderSource(x1,x2),
      qF: (x0,x1) => { x0.font = x1 },
      qG: (x0,x1,x2,x3) => x0.putImageData(x1,x2,x3),
      r: x0 => x0.identifier,
      rB: (x0,x1) => x0.createElement(x1),
      rC: (o, start, length) => new Int8Array(o.buffer, o.byteOffset + start, length),
      rD: (x0,x1,x2) => new Uint8Array(x0,x1,x2),
      rE: (x0,x1) => x0.compileShader(x1),
      rF: (x0,x1,x2,x3,x4) => x0.rect(x1,x2,x3,x4),
      rG: x0 => x0.height,
      s: x0 => x0.length,
      sB: (x0,x1,x2,x3,x4) => x0.drawElements(x1,x2,x3,x4),
      sC: Function.prototype.call.bind(DataView.prototype.getInt8),
      sD: (x0,x1,x2) => new DataView(x0,x1,x2),
      sE: (x0,x1,x2) => x0.getShaderParameter(x1,x2),
      sF: (x0,x1,x2,x3) => x0.strokeText(x1,x2,x3),
      sG: x0 => x0.width,
      t: x0 => x0.changedTouches,
      tB: (x0,x1,x2,x3) => x0.bufferSubData(x1,x2,x3),
      tC: (o, i) => o[i],
      tD: (o, p) => o[p],
      tE: (x0,x1) => x0.getShaderInfoLog(x1),
      tF: (x0,x1,x2,x3) => x0.fillText(x1,x2,x3),
      tG: x0 => x0.data,
      u: x0 => x0.shiftKey,
      uB: x0 => new Float32Array(x0),
      uC: o => o.length,
      uD: o => o.byteOffset,
      uE: x0 => x0.createBuffer(),
      uF: (x0,x1) => { x0.strokeStyle = x1 },
      uG: (x0,x1,x2,x3,x4) => x0.getImageData(x1,x2,x3,x4),
      v: o => o,
      vB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      vC: o => {
        if (o === undefined) return 1;
        var type = typeof o;
        if (type === 'boolean') return 2;
        if (type === 'number') return 3;
        if (type === 'string') return 4;
        if (o instanceof Array) return 5;
        if (ArrayBuffer.isView(o)) {
          if (o instanceof Int8Array) return 6;
          if (o instanceof Uint8Array) return 7;
          if (o instanceof Uint8ClampedArray) return 8;
          if (o instanceof Int16Array) return 9;
          if (o instanceof Uint16Array) return 10;
          if (o instanceof Int32Array) return 11;
          if (o instanceof Uint32Array) return 12;
          if (o instanceof Float32Array) return 13;
          if (o instanceof Float64Array) return 14;
          if (o instanceof DataView) return 15;
        }
        if (o instanceof ArrayBuffer) return 16;
        // Feature check for `SharedArrayBuffer` before doing a type-check.
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
            return 17;
        }
        if (o instanceof Promise) return 18;
        return 19;
      },
      vD: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float64Array) return 1;
        return 2;
      },
      vE: (x0,x1,x2) => x0.bindBuffer(x1,x2),
      vF: (x0,x1) => { x0.lineWidth = x1 },
      vG: (x0,x1,x2) => x0.uniform1f(x1,x2),
      w: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'boolean') return 1;
        return 2;
      },
      wB: (t, s) => t.set(s),
      wC: x0 => new Array(x0),
      wD: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint32Array) return 1;
        return 2;
      },
      wE: (x0,x1,x2,x3) => x0.bufferData(x1,x2,x3),
      wF: (x0,x1) => { x0.lineJoin = x1 },
      wG: (x0,x1,x2,x3) => x0.uniform2f(x1,x2,x3),
      x: x0 => x0.ctrlKey,
      xB: (o) => new DataView(o.buffer, o.byteOffset, o.byteLength),
      xC: o => [o],
      xD: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int32Array) return 1;
        return 2;
      },
      xE: (x0,x1,x2) => x0.uniform1i(x1,x2),
      xF: (x0,x1) => { x0.lineCap = x1 },
      xG: (x0,x1,x2,x3,x4,x5) => x0.uniform4f(x1,x2,x3,x4,x5),
      y: x0 => x0.altKey,
      yB: Function.prototype.call.bind(Object.getOwnPropertyDescriptor(DataView.prototype, 'byteLength').get),
      yC: (o0, o1) => [o0, o1],
      yD: o => o instanceof Uint16Array,
      yE: x0 => x0.devicePixelRatio,
      yF: (x0,x1,x2,x3,x4,x5) => x0.drawImage(x1,x2,x3,x4,x5),
      yG: () => {
        // On browsers return `globalThis.location.href`
        if (globalThis.location != null) {
          return globalThis.location.href;
        }
        return null;
      },
      z: x0 => x0.type,
      zB: Function.prototype.call.bind(DataView.prototype.setFloat32),
      zC: (o0, o1, o2) => [o0, o1, o2],
      zD: o => o instanceof Uint8ClampedArray,
      zE: x0 => x0.height,
      zF: (x0,x1) => x0.appendChild(x1),

    };

    const baseImports = {
      _: dart2wasm,
      Math: Math,
      Date: Date,
      Object: Object,
      Array: Array,
      Reflect: Reflect,
      WebAssembly: {
        JSTag: WebAssembly.JSTag,
      },
      "": new Proxy({}, { get(_, prop) { return prop; } }),

    };

    const jsStringPolyfill = {
      "charCodeAt": (s, i) => s.charCodeAt(i),
      "compare": (s1, s2) => {
        if (s1 < s2) return -1;
        if (s1 > s2) return 1;
        return 0;
      },
      "concat": (s1, s2) => s1 + s2,
      "equals": (s1, s2) => s1 === s2,
      "fromCharCode": (i) => String.fromCharCode(i),
      "length": (s) => s.length,
      "substring": (s, a, b) => s.substring(a, b),
      "fromCharCodeArray": (a, start, end) => {
        if (end <= start) return '';

        const read = dartInstance.exports.$wasmI16ArrayGet;
        let result = '';
        let index = start;
        const chunkLength = Math.min(end - index, 500);
        let array = new Array(chunkLength);
        while (index < end) {
          const newChunkLength = Math.min(end - index, 500);
          for (let i = 0; i < newChunkLength; i++) {
            array[i] = read(a, index++);
          }
          if (newChunkLength < chunkLength) {
            array = array.slice(0, newChunkLength);
          }
          result += String.fromCharCode(...array);
        }
        return result;
      },
      "intoCharCodeArray": (s, a, start) => {
        if (s === '') return 0;

        const write = dartInstance.exports.$wasmI16ArraySet;
        for (var i = 0; i < s.length; ++i) {
          write(a, start++, s.charCodeAt(i));
        }
        return s.length;
      },
      "test": (s) => typeof s == "string",
    };


    

    dartInstance = await WebAssembly.instantiate(this.module, {
      ...baseImports,
      ...additionalImports,
      
      "wasm:js-string": jsStringPolyfill,
    });

    return new InstantiatedApp(this, dartInstance);
  }
}

class InstantiatedApp {
  constructor(compiledApp, instantiatedModule) {
    this.compiledApp = compiledApp;
    this.instantiatedModule = instantiatedModule;
  }

  // Call the main function with the given arguments.
  invokeMain(...args) {
    this.instantiatedModule.exports.$invokeMain(args);
  }
}
