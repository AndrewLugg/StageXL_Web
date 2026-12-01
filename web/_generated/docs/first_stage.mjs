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
            AB: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      AC: () => globalThis,
      AD: (o0, o1, o2) => [o0, o1, o2],
      AE: (x0,x1) => x0.test(x1),
      AF: (x0,x1,x2) => x0.shaderSource(x1,x2),
      B: s => printToConsole(s),
      BB: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      BC: (string, token) => string.split(token),
      BD: (o0, o1, o2, o3) => [o0, o1, o2, o3],
      BE: x0 => x0.flags,
      BF: (x0,x1) => x0.compileShader(x1),
      C: Function.prototype.call.bind(Number.prototype.toString),
      CB: (p, s, f) => p.then(s, (e) => f(e, e === undefined)),
      CC: a => a.length,
      CD: (x0,x1,x2) => { x0[x1] = x2 },
      CE: (s, m) => {
        try {
          return new RegExp(s, m);
        } catch (e) {
          return String(e);
        }
      },
      CF: (x0,x1,x2) => x0.getShaderParameter(x1,x2),
      D: Function.prototype.call.bind(BigInt.prototype.toString),
      DB: Function.prototype.call.bind(Object.getOwnPropertyDescriptor(DataView.prototype, 'byteLength').get),
      DC: (a, i) => a[i],
      DD: x0 => new Uint8Array(x0),
      DE: o => o instanceof RegExp,
      DF: (x0,x1) => x0.getShaderInfoLog(x1),
      E: (exn) => {
        let stackString = exn.toString();
        let frames = stackString.split('\n');
        let drop = 4;
        if (frames[0].startsWith('Error')) {
            drop += 1;
        }
        return frames.slice(drop).join('\n');
      },
      EB: (o) => new DataView(o.buffer, o.byteOffset, o.byteLength),
      EC: o => o instanceof Array,
      ED: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI8ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      EE: s => s.toUpperCase(),
      EF: x0 => x0.createBuffer(),
      F: () => new Error().stack,
      FB: (o, start, length) => new Float64Array(o.buffer, o.byteOffset + start, length),
      FC: x0 => x0.button,
      FD: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint8Array) return 1;
        return 2;
      },
      FE: (o, p) => p in o,
      FF: (x0,x1,x2) => x0.bindBuffer(x1,x2),
      G: s => JSON.stringify(s),
      GB: Function.prototype.call.bind(DataView.prototype.getFloat64),
      GC: s => new Date(s * 1000).getTimezoneOffset() * 60,
      GD: x0 => x0.abort(),
      GE: (x0,x1) => x0[x1],
      GF: (x0,x1,x2,x3) => x0.bufferData(x1,x2,x3),
      H: Function.prototype.call.bind(Number.prototype.toString),
      HB: (o, start, length) => new Float32Array(o.buffer, o.byteOffset + start, length),
      HC: Date.now,
      HD: o => o.buffer,
      HE: x0 => x0.index,
      HF: (x0,x1,x2) => x0.uniform1i(x1,x2),
      I: Function.prototype.call.bind(String.prototype.indexOf),
      IB: Function.prototype.call.bind(DataView.prototype.getFloat32),
      IC: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      ID: (b, o) => new DataView(b, o),
      IE: (d, digits) => d.toFixed(digits),
      IF: x0 => x0.devicePixelRatio,
      J: (s, p, i) => s.lastIndexOf(p, i),
      JB: (o, start, length) => new Uint32Array(o.buffer, o.byteOffset + start, length),
      JC: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      JD: (b, o, l) => new DataView(b, o, l),
      JE: s => {
        if (!/^\s*[+-]?(?:Infinity|NaN|(?:\.\d+|\d+(?:\.\d*)?)(?:[eE][+-]?\d+)?)\s*$/.test(s)) {
          return NaN;
        }
        return parseFloat(s);
      },
      JF: (x0,x1) => { x0.outline = x1 },
      K: (exn) => {
        if (exn instanceof Error) {
          return exn.stack;
        } else {
          return null;
        }
      },
      KB: Function.prototype.call.bind(DataView.prototype.getUint32),
      KC: (x0,x1,x2,x3) => x0.texParameteri(x1,x2,x3),
      KD: () => new AbortController(),
      KE: s => s.trim(),
      KF: x0 => x0.outline,
      L: o => o === undefined,
      LB: (o, start, length) => new Int32Array(o.buffer, o.byteOffset + start, length),
      LC: x0 => x0.createTexture(),
      LD: (x0,x1,x2,x3,x4,x5) => ({method: x0,headers: x1,body: x2,credentials: x3,redirect: x4,signal: x5}),
      LE: x0 => x0.length,
      LF: (x0,x1) => { x0.tabIndex = x1 },
      M: o => String(o),
      MB: Function.prototype.call.bind(DataView.prototype.getInt32),
      MC: (x0,x1) => x0.activeTexture(x1),
      MD: (x0,x1) => globalThis.fetch(x0,x1),
      ME: (x0,x1) => x0.exec(x1),
      MF: x0 => x0.tabIndex,
      N: (x0,x1) => x0.querySelector(x1),
      NB: (o, start, length) => new Uint16Array(o.buffer, o.byteOffset + start, length),
      NC: (x0,x1,x2) => x0.bindTexture(x1,x2),
      ND: (x0,x1) => x0.get(x1),
      NE: (x0,x1,x2,x3,x4,x5,x6,x7,x8,x9) => x0.drawImage(x1,x2,x3,x4,x5,x6,x7,x8,x9),
      NF: () => globalThis.document,
      O: x0 => x0.random(),
      OB: Function.prototype.call.bind(DataView.prototype.getUint16),
      OC: (x0,x1) => x0.isEnabled(x1),
      OD: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      OE: (x0,x1) => { x0.globalCompositeOperation = x1 },
      P: o => o,
      PB: (o, start, length) => new Int16Array(o.buffer, o.byteOffset + start, length),
      PC: (x0,x1) => x0.disable(x1),
      PD: (x0,x1) => x0.forEach(x1),
      PE: (x0,x1,x2) => x0.lineTo(x1,x2),
      Q: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'number') return 1;
        return 2;
      },
      QB: Function.prototype.call.bind(DataView.prototype.getInt16),
      QC: (x0,x1,x2,x3,x4,x5,x6) => x0.texImage2D(x1,x2,x3,x4,x5,x6),
      QD: x0 => x0.name,
      QE: (x0,x1,x2,x3,x4) => x0.clearRect(x1,x2,x3,x4),
      R: () => globalThis.Math,
      RB: (o, start, length) => new Uint8ClampedArray(o.buffer, o.byteOffset + start, length),
      RC: x0 => x0.getError(),
      RD: x0 => x0.statusText,
      RE: (x0,x1,x2,x3,x4) => x0.fillRect(x1,x2,x3,x4),
      S: (l, r) => l === r,
      SB: Function.prototype.call.bind(DataView.prototype.getUint8),
      SC: (x0,x1,x2,x3,x4,x5,x6,x7,x8) => x0.texImage2D(x1,x2,x3,x4,x5,x6,x7,x8),
      SD: x0 => x0.url,
      SE: x0 => x0.height,
      T: (string, times) => string.repeat(times),
      TB: (o, start, length) => new Uint8Array(o.buffer, o.byteOffset + start, length),
      TC: (x0,x1,x2,x3) => x0.drawImage(x1,x2,x3),
      TD: x0 => x0.status,
      TE: x0 => x0.width,
      U: () => typeof dartUseDateNowForTicks !== "undefined",
      UB: (o, start, length) => new Int8Array(o.buffer, o.byteOffset + start, length),
      UC: (x0,x1) => x0.enable(x1),
      UD: x0 => x0.getReader(),
      UE: (x0,x1,x2) => x0.pixelStorei(x1,x2),
      V: () => Date.now(),
      VB: Function.prototype.call.bind(DataView.prototype.getInt8),
      VC: (x0,x1) => x0.getContext(x1),
      VD: x0 => x0.read(),
      VE: (x0,x1,x2) => x0.blendFunc(x1,x2),
      W: () => 1000 * performance.now(),
      WB: (o, i) => o[i],
      WC: (x0,x1) => x0.createElement(x1),
      WD: x0 => x0.value,
      WE: (x0,x1,x2) => x0.getContext(x1,x2),
      X: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI8ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      XB: o => o.length,
      XC: (x0,x1,x2,x3,x4) => x0.drawElements(x1,x2,x3,x4),
      XD: x0 => x0.cancel(),
      XE: (x0,x1) => x0.blendEquation(x1),
      Y: x0 => x0.beginPath(),
      YB: o => {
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
      YC: (x0,x1,x2,x3) => x0.bufferSubData(x1,x2,x3),
      YD: x0 => x0.done,
      YE: (x0,x1,x2,x3) => x0.uniformMatrix4fv(x1,x2,x3),
      Z: (x0,x1) => { x0.globalAlpha = x1 },
      ZB: () => globalThis.window,
      ZC: x0 => new Float32Array(x0),
      ZD: x0 => x0.body,
      ZE: (x0,x1,x2,x3,x4) => x0.viewport(x1,x2,x3,x4),
      a: o => o,
      aB: (x0,x1) => { x0.cursor = x1 },
      aC: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      aD: Function.prototype.call.bind(String.prototype.toLowerCase),
      aE: (x0,x1,x2,x3) => x0.stencilFunc(x1,x2,x3),
      b: (x0,x1,x2,x3,x4,x5,x6) => x0.setTransform(x1,x2,x3,x4,x5,x6),
      bB: x0 => x0.preventDefault(),
      bC: Function.prototype.call.bind(DataView.prototype.setFloat64),
      bD: Object.is,
      bE: x0 => x0.createFramebuffer(),
      c: x0 => x0.closePath(),
      cB: (x0,x1) => x0.item(x1),
      cC: Function.prototype.call.bind(DataView.prototype.setFloat32),
      cD: o => {
        if (o === null || o === undefined) return 0;
        if (typeof(o) === 'string') return 1;
        return 2;
      },
      cE: (x0,x1,x2) => x0.bindFramebuffer(x1,x2),
      d: b => !!b,
      dB: x0 => x0.focus(),
      dC: (t, s) => t.set(s),
      dD: x0 => x0.headers,
      dE: (x0,x1,x2,x3,x4,x5) => x0.framebufferTexture2D(x1,x2,x3,x4,x5),
      e: (x0,x1,x2,x3,x4,x5,x6) => x0.arc(x1,x2,x3,x4,x5,x6),
      eB: x0 => x0.clientY,
      eC: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float32Array) return 1;
        return 2;
      },
      eD: x0 => x0.signal,
      eE: (x0,x1,x2,x3,x4) => x0.framebufferRenderbuffer(x1,x2,x3,x4),
      f: (x0,x1,x2) => x0.moveTo(x1,x2),
      fB: x0 => x0.clientX,
      fC: x0 => new Int16Array(x0),
      fD: () => ({}),
      fE: x0 => x0.createRenderbuffer(),
      g: x0 => x0.fill(),
      gB: x0 => x0.identifier,
      gC: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI16ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      gD: (o, p, v) => o[p] = v,
      gE: (x0,x1,x2) => x0.bindRenderbuffer(x1,x2),
      h: (x0,x1) => { x0.fillStyle = x1 },
      hB: x0 => x0.length,
      hC: Function.prototype.call.bind(DataView.prototype.setInt32),
      hD: () => [],
      hE: (x0,x1,x2,x3,x4) => x0.renderbufferStorage(x1,x2,x3,x4),
      i: x0 => x0.getBoundingClientRect(),
      iB: x0 => x0.changedTouches,
      iC: Function.prototype.call.bind(DataView.prototype.setUint32),
      iD: (a, i) => a.push(i),
      iE: (x0,x1,x2,x3,x4) => x0.colorMask(x1,x2,x3,x4),
      j: (x0,x1) => { x0.height = x1 },
      jB: x0 => x0.shiftKey,
      jC: Function.prototype.call.bind(DataView.prototype.setInt16),
      jD: x0 => new Int8Array(x0),
      jE: (x0,x1,x2,x3,x4) => x0.clearColor(x1,x2,x3,x4),
      k: (x0,x1) => { x0.width = x1 },
      kB: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'boolean') return 1;
        return 2;
      },
      kC: Function.prototype.call.bind(DataView.prototype.setUint16),
      kD: x0 => new Uint8ClampedArray(x0),
      kE: (x0,x1) => x0.clear(x1),
      l: x0 => x0.style,
      lB: x0 => x0.ctrlKey,
      lC: Function.prototype.call.bind(DataView.prototype.setUint8),
      lD: x0 => new Uint16Array(x0),
      lE: (x0,x1,x2,x3,x4,x5,x6) => x0.vertexAttribPointer(x1,x2,x3,x4,x5,x6),
      m: (x0,x1) => { x0.height = x1 },
      mB: x0 => x0.altKey,
      mC: Function.prototype.call.bind(DataView.prototype.setInt8),
      mD: x0 => new Int32Array(x0),
      mE: (x0,x1) => x0.useProgram(x1),
      n: (x0,x1) => { x0.width = x1 },
      nB: x0 => x0.type,
      nC: o => o instanceof Int16Array,
      nD: x0 => new Uint32Array(x0),
      nE: (x0,x1,x2) => x0.getProgramParameter(x1,x2),
      o: x0 => x0.clientHeight,
      oB: x0 => x0.cancelable,
      oC: x0 => x0.height,
      oD: x0 => new Float64Array(x0),
      oE: (x0,x1,x2) => x0.getActiveUniform(x1,x2),
      p: x0 => x0.clientWidth,
      pB: x0 => new TouchEvent(x0),
      pC: x0 => x0.width,
      pD: x0 => new ArrayBuffer(x0),
      pE: (x0,x1,x2) => x0.getUniformLocation(x1,x2),
      q: x0 => x0.top,
      qB: x0 => x0.deltaY,
      qC: (x0,x1) => { x0.src = x1 },
      qD: (x0,x1,x2) => new Uint8Array(x0,x1,x2),
      qE: x0 => x0.name,
      r: x0 => x0.clientTop,
      rB: x0 => x0.deltaX,
      rC: x0 => x0.src,
      rD: (x0,x1,x2) => new DataView(x0,x1,x2),
      rE: (x0,x1,x2) => x0.getActiveAttrib(x1,x2),
      s: x0 => x0.left,
      sB: x0 => x0.shiftKey,
      sC: (x0,x1,x2,x3) => x0.removeEventListener(x1,x2,x3),
      sD: (o, p) => o[p],
      sE: (x0,x1,x2) => x0.getAttribLocation(x1,x2),
      t: x0 => x0.clientLeft,
      tB: x0 => x0.ctrlKey,
      tC: x0 => x0.height,
      tD: o => o.byteOffset,
      tE: (x0,x1) => x0.enableVertexAttribArray(x1),
      u: (c) =>
      queueMicrotask(() => dartInstance.exports.$invokeCallback(c)),
      uB: x0 => x0.altKey,
      uC: x0 => x0.width,
      uD: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float64Array) return 1;
        return 2;
      },
      uE: x0 => x0.createProgram(),
      v: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      vB: x0 => x0.clientY,
      vC: x0 => new Blob(x0),
      vD: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint32Array) return 1;
        return 2;
      },
      vE: (x0,x1,x2) => x0.attachShader(x1,x2),
      w: (x0,x1) => x0.requestAnimationFrame(x1),
      wB: x0 => x0.clientX,
      wC: (x0,x1) => x0.createImageBitmap(x1),
      wD: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int32Array) return 1;
        return 2;
      },
      wE: (x0,x1) => x0.linkProgram(x1),
      x: o => o,
      xB: x0 => x0.dataTransfer,
      xC: x0 => new Array(x0),
      xD: o => o instanceof Uint16Array,
      xE: x0 => x0.isContextLost(),
      y: o => typeof o === 'function' && o[jsWrappedDartFunctionSymbol] === true,
      yB: (o, c) => o instanceof c,
      yC: o => [o],
      yD: o => o instanceof Uint8ClampedArray,
      yE: (x0,x1) => x0.getProgramInfoLog(x1),
      z: f => f.dartFunction,
      zB: (o, p) => o[p],
      zC: (o0, o1) => [o0, o1],
      zD: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int8Array) return 1;
        return 2;
      },
      zE: (x0,x1) => x0.createShader(x1),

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
