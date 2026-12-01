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
            AB: (x0,x1) => x0.append(x1),
      AC: (x0,x1) => { x0.volume = x1 },
      AD: Function.prototype.call.bind(DataView.prototype.getInt8),
      AE: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float32Array) return 1;
        return 2;
      },
      AF: (x0,x1,x2,x3,x4,x5,x6) => x0.arc(x1,x2,x3,x4,x5,x6),
      AG: Date.now,
      B: s => printToConsole(s),
      BB: x0 => x0.remove(),
      BC: (x0,x1) => x0.cloneNode(x1),
      BD: (o, i) => o[i],
      BE: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint32Array) return 1;
        return 2;
      },
      BF: x0 => x0.closePath(),
      BG: (x0,x1,x2) => x0.pixelStorei(x1,x2),
      C: Function.prototype.call.bind(Number.prototype.toString),
      CB: x0 => x0.offsetTop,
      CC: x0 => x0.readyState,
      CD: o => o.length,
      CE: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int32Array) return 1;
        return 2;
      },
      CF: x0 => x0.stroke(),
      CG: (x0,x1,x2) => x0.blendFunc(x1,x2),
      D: Function.prototype.call.bind(BigInt.prototype.toString),
      DB: (x0,x1) => { x0.verticalAlign = x1 },
      DC: x0 => x0.duration,
      DD: o => {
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
      DE: o => o instanceof Uint16Array,
      DF: (x0,x1) => { x0.lineCap = x1 },
      DG: (x0,x1,x2) => x0.getContext(x1,x2),
      E: (exn) => {
        let stackString = exn.toString();
        let frames = stackString.split('\n');
        let drop = 4;
        if (frames[0].startsWith('Error')) {
            drop += 1;
        }
        return frames.slice(drop).join('\n');
      },
      EB: x0 => x0.body,
      EC: (x0,x1) => x0.appendChild(x1),
      ED: x0 => new ArrayBuffer(x0),
      EE: o => o instanceof Int16Array,
      EF: (x0,x1) => { x0.lineJoin = x1 },
      EG: (x0,x1) => x0.blendEquation(x1),
      F: () => new Error().stack,
      FB: (x0,x1) => { x0.height = x1 },
      FC: x0 => x0.load(),
      FD: (x0,x1,x2) => new Uint8Array(x0,x1,x2),
      FE: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int8Array) return 1;
        return 2;
      },
      FF: (x0,x1) => { x0.lineWidth = x1 },
      FG: (x0,x1,x2,x3) => x0.uniformMatrix4fv(x1,x2,x3),
      G: s => JSON.stringify(s),
      GB: (x0,x1) => { x0.width = x1 },
      GC: (x0,x1) => { x0.src = x1 },
      GD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI8ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      GE: s => s.toUpperCase(),
      GF: (x0,x1) => { x0.strokeStyle = x1 },
      GG: (x0,x1,x2,x3,x4) => x0.viewport(x1,x2,x3,x4),
      H: Function.prototype.call.bind(Number.prototype.toString),
      HB: (x0,x1) => { x0.display = x1 },
      HC: (x0,x1) => { x0.preload = x1 },
      HD: (x0,x1,x2) => new DataView(x0,x1,x2),
      HE: (x0,x1) => x0.isEnabled(x1),
      HF: x0 => x0.save(),
      HG: (x0,x1,x2,x3) => x0.stencilFunc(x1,x2,x3),
      I: Function.prototype.call.bind(String.prototype.indexOf),
      IB: (x0,x1) => { x0.textContent = x1 },
      IC: x0 => x0.error,
      ID: (o, p) => o[p],
      IE: (x0,x1) => x0.disable(x1),
      IF: (x0,x1,x2,x3,x4) => x0.rect(x1,x2,x3,x4),
      IG: (x0,x1,x2,x3,x4) => x0.scissor(x1,x2,x3,x4),
      J: (s, p, i) => s.lastIndexOf(p, i),
      JB: (x0,x1) => { x0.font = x1 },
      JC: x0 => x0.src,
      JD: (t, s) => t.set(s),
      JE: (x0,x1,x2,x3) => x0.drawImage(x1,x2,x3),
      JF: x0 => x0.clip(),
      JG: x0 => x0.createFramebuffer(),
      K: (exn) => {
        if (exn instanceof Error) {
          return exn.stack;
        } else {
          return null;
        }
      },
      KB: x0 => x0.style,
      KC: (x0,x1) => x0.decodeAudioData(x1),
      KD: o => o.byteOffset,
      KE: (x0,x1,x2,x3,x4,x5,x6) => x0.texImage2D(x1,x2,x3,x4,x5,x6),
      KF: (x0,x1,x2,x3) => x0.strokeText(x1,x2,x3),
      KG: (x0,x1,x2) => x0.bindFramebuffer(x1,x2),
      L: o => o === undefined,
      LB: Function.prototype.call.bind(String.prototype.toLowerCase),
      LC: x0 => x0.createBufferSource(),
      LD: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint8Array) return 1;
        return 2;
      },
      LE: (x0,x1) => x0.enable(x1),
      LF: (x0,x1,x2,x3) => x0.fillText(x1,x2,x3),
      LG: (x0,x1,x2,x3,x4,x5) => x0.framebufferTexture2D(x1,x2,x3,x4,x5),
      M: o => String(o),
      MB: Object.is,
      MC: (x0,x1,x2) => x0.start(x1,x2),
      MD: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof ArrayBuffer) return 1;
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
          return 2;
        }
        return 3;
      },
      ME: x0 => x0.createTexture(),
      MF: (x0,x1,x2,x3,x4,x5,x6,x7,x8,x9) => x0.drawImage(x1,x2,x3,x4,x5,x6,x7,x8,x9),
      MG: (x0,x1,x2,x3,x4) => x0.framebufferRenderbuffer(x1,x2,x3,x4),
      N: (x0,x1) => x0.querySelector(x1),
      NB: Function.prototype.call.bind(DataView.prototype.getUint8),
      NC: (x0,x1,x2,x3) => x0.start(x1,x2,x3),
      ND: x0 => x0.abort(),
      NE: (x0,x1) => x0.activeTexture(x1),
      NF: (x0,x1,x2,x3,x4,x5,x6) => x0.transform(x1,x2,x3,x4,x5,x6),
      NG: x0 => x0.createRenderbuffer(),
      O: (c) =>
      queueMicrotask(() => dartInstance.exports.$invokeCallback(c)),
      OB: o => o instanceof Uint8ClampedArray,
      OC: x0 => x0.currentTime,
      OD: () => new AbortController(),
      OE: (x0,x1,x2) => x0.bindTexture(x1,x2),
      OF: (x0,x1,x2,x3,x4) => x0.clearRect(x1,x2,x3,x4),
      OG: (x0,x1,x2) => x0.bindRenderbuffer(x1,x2),
      P: (l, r) => l === r,
      PB: (o) => new DataView(o.buffer, o.byteOffset, o.byteLength),
      PC: (x0,x1) => { x0.loopEnd = x1 },
      PD: (x0,x1,x2,x3,x4,x5) => ({method: x0,headers: x1,body: x2,credentials: x3,redirect: x4,signal: x5}),
      PE: x0 => x0.getError(),
      PF: (x0,x1,x2,x3,x4) => x0.fillRect(x1,x2,x3,x4),
      PG: (x0,x1,x2,x3,x4) => x0.renderbufferStorage(x1,x2,x3,x4),
      Q: x0 => x0.random(),
      QB: Function.prototype.call.bind(Object.getOwnPropertyDescriptor(DataView.prototype, 'byteLength').get),
      QC: (x0,x1) => { x0.loopStart = x1 },
      QD: (x0,x1) => globalThis.fetch(x0,x1),
      QE: (x0,x1,x2,x3,x4,x5,x6,x7,x8) => x0.texImage2D(x1,x2,x3,x4,x5,x6,x7,x8),
      QF: x0 => x0.height,
      QG: (x0,x1,x2,x3) => x0.stencilOp(x1,x2,x3),
      R: o => o,
      RB: x0 => x0.data,
      RC: (x0,x1) => { x0.loop = x1 },
      RD: (x0,x1) => x0.get(x1),
      RE: (x0,x1,x2,x3) => x0.texParameteri(x1,x2,x3),
      RF: x0 => x0.width,
      RG: (x0,x1,x2,x3,x4) => x0.colorMask(x1,x2,x3,x4),
      S: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'number') return 1;
        return 2;
      },
      SB: x0 => x0.height,
      SC: (x0,x1) => { x0.buffer = x1 },
      SD: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      SE: (x0,x1,x2,x3,x4) => x0.drawElements(x1,x2,x3,x4),
      SF: x0 => x0.getBoundingClientRect(),
      SG: (x0,x1,x2,x3,x4) => x0.clearColor(x1,x2,x3,x4),
      T: () => globalThis.Math,
      TB: x0 => x0.width,
      TC: (x0,x1,x2) => x0.setValueAtTime(x1,x2),
      TD: (x0,x1) => x0.forEach(x1),
      TE: (x0,x1,x2,x3) => x0.bufferSubData(x1,x2,x3),
      TF: x0 => x0.clientHeight,
      TG: (x0,x1) => x0.clear(x1),
      U: (o, p, r) => o.replace(p, () => r),
      UB: (x0,x1,x2,x3,x4) => x0.getImageData(x1,x2,x3,x4),
      UC: x0 => x0.gain,
      UD: x0 => x0.name,
      UE: x0 => x0.height,
      UF: x0 => x0.clientWidth,
      UG: (x0,x1,x2,x3,x4,x5,x6) => x0.vertexAttribPointer(x1,x2,x3,x4,x5,x6),
      V: (x0,x1) => { x0.lastIndex = x1 },
      VB: (x0,x1,x2,x3,x4,x5) => x0.drawImage(x1,x2,x3,x4,x5),
      VC: (x0,x1) => x0.stop(x1),
      VD: x0 => x0.statusText,
      VE: x0 => x0.width,
      VF: x0 => x0.top,
      VG: (x0,x1) => x0.useProgram(x1),
      W: o => o,
      WB: (o, c) => o instanceof c,
      WC: x0 => x0.duration,
      WD: x0 => x0.url,
      WE: (x0,x1) => { x0.src = x1 },
      WF: x0 => x0.clientTop,
      WG: (x0,x1,x2) => x0.getProgramParameter(x1,x2),
      X: (s, m) => {
        try {
          return new RegExp(s, m);
        } catch (e) {
          return String(e);
        }
      },
      XB: (o, p) => o[p],
      XC: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      XD: x0 => x0.status,
      XE: x0 => x0.src,
      XF: x0 => x0.left,
      XG: (x0,x1,x2) => x0.getActiveUniform(x1,x2),
      Y: o => o instanceof RegExp,
      YB: () => globalThis,
      YC: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      YD: x0 => x0.cancel(),
      YE: x0 => x0.height,
      YF: x0 => x0.clientLeft,
      YG: (x0,x1,x2) => x0.getUniformLocation(x1,x2),
      Z: (string, times) => string.repeat(times),
      ZB: (x0,x1) => { x0.globalAlpha = x1 },
      ZC: (p, s, f) => p.then(s, (e) => f(e, e === undefined)),
      ZD: x0 => x0.getReader(),
      ZE: x0 => x0.width,
      ZF: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      ZG: x0 => x0.name,
      a: o => o,
      aB: (x0,x1) => { x0.globalCompositeOperation = x1 },
      aC: o => typeof o === 'function' && o[jsWrappedDartFunctionSymbol] === true,
      aD: x0 => x0.read(),
      aE: x0 => new Blob(x0),
      aF: (x0,x1) => x0.requestAnimationFrame(x1),
      aG: (x0,x1,x2) => x0.getActiveAttrib(x1,x2),
      b: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'boolean') return 1;
        return 2;
      },
      bB: Function.prototype.call.bind(DataView.prototype.setUint8),
      bC: f => f.dartFunction,
      bD: x0 => x0.value,
      bE: (x0,x1) => x0.createImageBitmap(x1),
      bF: (x0,x1) => { x0.cursor = x1 },
      bG: (x0,x1,x2) => x0.getAttribLocation(x1,x2),
      c: x0 => x0.dotAll,
      cB: (a, i, v) => a[i] = v,
      cC: o => o.buffer,
      cD: x0 => x0.done,
      cE: o => [o],
      cF: x0 => x0.preventDefault(),
      cG: (x0,x1) => x0.enableVertexAttribArray(x1),
      d: x0 => x0.unicode,
      dB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI8ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      dC: (b, o) => new DataView(b, o),
      dD: x0 => x0.body,
      dE: (o0, o1) => [o0, o1],
      dF: (x0,x1) => x0.item(x1),
      dG: x0 => x0.createProgram(),
      e: x0 => x0.ignoreCase,
      eB: (o, start, length) => new Uint8ClampedArray(o.buffer, o.byteOffset + start, length),
      eC: (b, o, l) => new DataView(b, o, l),
      eD: o => {
        if (o === null || o === undefined) return 0;
        if (typeof(o) === 'string') return 1;
        return 2;
      },
      eE: (o0, o1, o2) => [o0, o1, o2],
      eF: x0 => x0.focus(),
      eG: (x0,x1,x2) => x0.attachShader(x1,x2),
      f: x0 => x0.multiline,
      fB: (x0,x1) => x0.canPlayType(x1),
      fC: (o, start, length) => new Float64Array(o.buffer, o.byteOffset + start, length),
      fD: x0 => x0.headers,
      fE: (o0, o1, o2, o3) => [o0, o1, o2, o3],
      fF: x0 => x0.clientY,
      fG: (x0,x1) => x0.linkProgram(x1),
      g: (o, p, r) => o.replaceAll(p, () => r),
      gB: (x0,x1) => x0.test(x1),
      gC: Function.prototype.call.bind(DataView.prototype.setFloat64),
      gD: x0 => x0.signal,
      gE: (s) => +s,
      gF: x0 => x0.clientX,
      gG: x0 => x0.isContextLost(),
      h: (x0,x1,x2,x3,x4,x5,x6) => x0.setTransform(x1,x2,x3,x4,x5,x6),
      hB: x0 => x0.userAgent,
      hC: Function.prototype.call.bind(DataView.prototype.getFloat64),
      hD: x0 => new Uint8Array(x0),
      hE: s => {
        if (!/^\s*[+-]?(?:Infinity|NaN|(?:\.\d+|\d+(?:\.\d*)?)(?:[eE][+-]?\d+)?)\s*$/.test(s)) {
          return NaN;
        }
        return parseFloat(s);
      },
      hF: x0 => x0.identifier,
      hG: (x0,x1) => x0.getProgramInfoLog(x1),
      i: (x0,x1) => x0.measureText(x1),
      iB: x0 => x0.navigator,
      iC: (o, start, length) => new Float32Array(o.buffer, o.byteOffset + start, length),
      iD: () => ({}),
      iE: s => s.trim(),
      iF: x0 => x0.length,
      iG: (x0,x1) => x0.createShader(x1),
      j: x0 => x0.width,
      jB: x0 => x0.createGain(),
      jC: Function.prototype.call.bind(DataView.prototype.setFloat32),
      jD: (o, p, v) => o[p] = v,
      jE: (decoder, codeUnits) => decoder.decode(codeUnits),
      jF: x0 => x0.changedTouches,
      jG: (x0,x1,x2) => x0.shaderSource(x1,x2),
      k: (x0,x1) => { x0.textBaseline = x1 },
      kB: (x0,x1) => x0.connect(x1),
      kC: Function.prototype.call.bind(DataView.prototype.getFloat32),
      kD: () => [],
      kE: () => new TextDecoder("utf-8", {fatal: true}),
      kF: x0 => x0.shiftKey,
      kG: (x0,x1) => x0.compileShader(x1),
      l: (x0,x1) => { x0.textAlign = x1 },
      lB: x0 => x0.destination,
      lC: (o, start, length) => new Uint32Array(o.buffer, o.byteOffset + start, length),
      lD: (a, i) => a.push(i),
      lE: () => new TextDecoder("utf-8", {fatal: false}),
      lF: x0 => x0.ctrlKey,
      lG: (x0,x1,x2) => x0.getShaderParameter(x1,x2),
      m: (x0,x1) => { x0.font = x1 },
      mB: () => new AudioContext(),
      mC: Function.prototype.call.bind(DataView.prototype.setUint32),
      mD: x0 => new Int8Array(x0),
      mE: () => {
        return typeof process != "undefined" &&
               Object.prototype.toString.call(process) == "[object process]" &&
               process.platform == "win32"
      },
      mF: x0 => x0.altKey,
      mG: (x0,x1) => x0.getShaderInfoLog(x1),
      n: (x0,x1) => x0.exec(x1),
      nB: (o, p) => p in o,
      nC: Function.prototype.call.bind(DataView.prototype.getUint32),
      nD: x0 => new Uint8ClampedArray(x0),
      nE: () => {
        // On browsers return `globalThis.location.href`
        if (globalThis.location != null) {
          return globalThis.location.href;
        }
        return null;
      },
      nF: x0 => x0.type,
      nG: x0 => x0.createBuffer(),
      o: x0 => x0.length,
      oB: () => globalThis.window,
      oC: (o, start, length) => new Int32Array(o.buffer, o.byteOffset + start, length),
      oD: x0 => new Int16Array(x0),
      oE: x0 => x0.pop(),
      oF: x0 => x0.cancelable,
      oG: (x0,x1,x2) => x0.bindBuffer(x1,x2),
      p: (string, token) => string.split(token),
      pB: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      pC: Function.prototype.call.bind(DataView.prototype.setInt32),
      pD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI16ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      pE: (d, digits) => d.toFixed(digits),
      pF: x0 => new TouchEvent(x0),
      pG: (x0,x1,x2,x3) => x0.bufferData(x1,x2,x3),
      q: o => o instanceof Array,
      qB: b => !!b,
      qC: Function.prototype.call.bind(DataView.prototype.getInt32),
      qD: x0 => new Uint16Array(x0),
      qE: x0 => x0.devicePixelRatio,
      qF: x0 => x0.deltaY,
      qG: (x0,x1,x2) => x0.uniform1i(x1,x2),
      r: (a, i) => a[i],
      rB: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      rC: (o, start, length) => new Uint16Array(o.buffer, o.byteOffset + start, length),
      rD: x0 => new Int32Array(x0),
      rE: () => typeof dartUseDateNowForTicks !== "undefined",
      rF: x0 => x0.deltaX,
      rG: (x0,x1) => { x0.outline = x1 },
      s: a => a.length,
      sB: x0 => x0.pause(),
      sC: Function.prototype.call.bind(DataView.prototype.setUint16),
      sD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      sE: () => Date.now(),
      sF: x0 => x0.shiftKey,
      sG: x0 => x0.outline,
      t: x0 => x0.index,
      tB: (handle) => clearTimeout(handle),
      tC: Function.prototype.call.bind(DataView.prototype.getUint16),
      tD: x0 => new Uint32Array(x0),
      tE: () => 1000 * performance.now(),
      tF: x0 => x0.ctrlKey,
      tG: (x0,x1) => { x0.tabIndex = x1 },
      u: (x0,x1) => x0[x1],
      uB: (x0,x1,x2,x3) => x0.removeEventListener(x1,x2,x3),
      uC: (o, start, length) => new Int16Array(o.buffer, o.byteOffset + start, length),
      uD: x0 => new Float32Array(x0),
      uE: x0 => x0.restore(),
      uF: x0 => x0.altKey,
      uG: x0 => x0.tabIndex,
      v: x0 => x0.flags,
      vB: (x0,x1) => { x0.currentTime = x1 },
      vC: Function.prototype.call.bind(DataView.prototype.setInt16),
      vD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      vE: x0 => x0.beginPath(),
      vF: x0 => x0.clientY,
      vG: (x0,x1,x2,x3) => x0.createBuffer(x1,x2,x3),
      w: (x0,x1) => x0.getContext(x1),
      wB: x0 => x0.currentTime,
      wC: Function.prototype.call.bind(DataView.prototype.getInt16),
      wD: x0 => new Float64Array(x0),
      wE: (x0,x1,x2) => x0.moveTo(x1,x2),
      wF: x0 => x0.clientX,
      wG: (x0,x1) => x0.start(x1),
      x: (x0,x1) => { x0.height = x1 },
      xB: x0 => x0.target,
      xC: (o, start, length) => new Uint8Array(o.buffer, o.byteOffset + start, length),
      xD: x0 => new Array(x0),
      xE: (x0,x1,x2) => x0.lineTo(x1,x2),
      xF: x0 => x0.dataTransfer,
      xG: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      y: (x0,x1) => { x0.width = x1 },
      yB: x0 => x0.play(),
      yC: (o, start, length) => new Int8Array(o.buffer, o.byteOffset + start, length),
      yD: (x0,x1,x2) => { x0[x1] = x2 },
      yE: x0 => x0.fill(),
      yF: x0 => x0.button,
      yG: () => globalThis.document,
      z: (x0,x1) => x0.createElement(x1),
      zB: (ms, c) =>
      setTimeout(() => dartInstance.exports.$invokeCallback(c),ms),
      zC: Function.prototype.call.bind(DataView.prototype.setInt8),
      zD: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float64Array) return 1;
        return 2;
      },
      zE: (x0,x1) => { x0.fillStyle = x1 },
      zF: s => new Date(s * 1000).getTimezoneOffset() * 60,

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
