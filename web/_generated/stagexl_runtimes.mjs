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
            AB: (o, start, length) => new Int16Array(o.buffer, o.byteOffset + start, length),
      AC: (x0,x1,x2) => x0.attachShader(x1,x2),
      AD: (o, start, length) => new Uint8Array(o.buffer, o.byteOffset + start, length),
      AE: x0 => new Array(x0),
      AF: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint32Array) return 1;
        return 2;
      },
      B: s => printToConsole(s),
      BB: Function.prototype.call.bind(DataView.prototype.getInt16),
      BC: (x0,x1) => x0.linkProgram(x1),
      BD: Function.prototype.call.bind(DataView.prototype.setInt8),
      BE: o => [o],
      BF: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int32Array) return 1;
        return 2;
      },
      C: Function.prototype.call.bind(Number.prototype.toString),
      CB: (x0,x1,x2,x3,x4) => x0.fillRect(x1,x2,x3,x4),
      CC: x0 => x0.isContextLost(),
      CD: (o, start, length) => new Int8Array(o.buffer, o.byteOffset + start, length),
      CE: (o0, o1) => [o0, o1],
      CF: o => o instanceof Uint16Array,
      D: Function.prototype.call.bind(BigInt.prototype.toString),
      DB: (x0,x1) => { x0.fillStyle = x1 },
      DC: (x0,x1) => x0.getProgramInfoLog(x1),
      DD: Function.prototype.call.bind(DataView.prototype.getInt8),
      DE: (o0, o1, o2) => [o0, o1, o2],
      DF: o => o instanceof Uint8ClampedArray,
      E: (exn) => {
        let stackString = exn.toString();
        let frames = stackString.split('\n');
        let drop = 4;
        if (frames[0].startsWith('Error')) {
            drop += 1;
        }
        return frames.slice(drop).join('\n');
      },
      EB: (x0,x1,x2,x3,x4,x5,x6) => x0.setTransform(x1,x2,x3,x4,x5,x6),
      EC: o => {
        if (o === null || o === undefined) return 0;
        if (typeof(o) === 'string') return 1;
        return 2;
      },
      ED: (o, i) => o[i],
      EE: (o0, o1, o2, o3) => [o0, o1, o2, o3],
      EF: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int8Array) return 1;
        return 2;
      },
      F: () => new Error().stack,
      FB: (x0,x1) => { x0.globalAlpha = x1 },
      FC: (x0,x1) => x0.createShader(x1),
      FD: o => o.length,
      FE: (x0,x1,x2) => { x0[x1] = x2 },
      FF: (x0,x1) => x0.test(x1),
      G: s => JSON.stringify(s),
      GB: (x0,x1) => { x0.globalCompositeOperation = x1 },
      GC: (x0,x1,x2) => x0.shaderSource(x1,x2),
      GD: o => {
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
      GE: x0 => new Uint8Array(x0),
      GF: (decoder, codeUnits) => decoder.decode(codeUnits),
      H: Function.prototype.call.bind(Number.prototype.toString),
      HB: (x0,x1,x2,x3,x4,x5) => x0.drawImage(x1,x2,x3,x4,x5),
      HC: (x0,x1) => x0.compileShader(x1),
      HD: () => globalThis.window,
      HE: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI8ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      HF: () => new TextDecoder("utf-8", {fatal: true}),
      I: Function.prototype.call.bind(String.prototype.indexOf),
      IB: (o, c) => o instanceof c,
      IC: (x0,x1,x2) => x0.getShaderParameter(x1,x2),
      ID: (x0,x1) => { x0.cursor = x1 },
      IE: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint8Array) return 1;
        return 2;
      },
      IF: () => new TextDecoder("utf-8", {fatal: false}),
      J: (s, p, i) => s.lastIndexOf(p, i),
      JB: (o, p) => o[p],
      JC: (x0,x1) => x0.getShaderInfoLog(x1),
      JD: x0 => x0.preventDefault(),
      JE: x0 => x0.abort(),
      JF: s => s.toUpperCase(),
      K: (exn) => {
        if (exn instanceof Error) {
          return exn.stack;
        } else {
          return null;
        }
      },
      KB: () => globalThis,
      KC: x0 => x0.createBuffer(),
      KD: (x0,x1) => x0.item(x1),
      KE: (a, i, v) => a[i] = v,
      KF: (o, p) => p in o,
      L: o => o === undefined,
      LB: (string, token) => string.split(token),
      LC: (x0,x1,x2) => x0.bindBuffer(x1,x2),
      LD: x0 => x0.focus(),
      LE: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI8ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      LF: (d, digits) => d.toFixed(digits),
      M: o => String(o),
      MB: o => o instanceof Array,
      MC: (x0,x1,x2,x3) => x0.bufferData(x1,x2,x3),
      MD: x0 => x0.clientY,
      ME: o => o.buffer,
      MF: (x0,x1,x2) => x0.pixelStorei(x1,x2),
      N: x0 => x0.random(),
      NB: (a, i) => a[i],
      NC: (x0,x1,x2) => x0.translate(x1,x2),
      ND: x0 => x0.clientX,
      NE: (b, o) => new DataView(b, o),
      NF: (x0,x1,x2) => x0.blendFunc(x1,x2),
      O: o => o,
      OB: a => a.length,
      OC: (x0,x1) => x0.rotate(x1),
      OD: x0 => x0.identifier,
      OE: (b, o, l) => new DataView(b, o, l),
      OF: (x0,x1,x2) => x0.getContext(x1,x2),
      P: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'number') return 1;
        return 2;
      },
      PB: (x0,x1,x2,x3,x4) => x0.clearRect(x1,x2,x3,x4),
      PC: (x0,x1,x2) => x0.scale(x1,x2),
      PD: x0 => x0.length,
      PE: () => new AbortController(),
      PF: (x0,x1) => x0.blendEquation(x1),
      Q: () => globalThis.Math,
      QB: (x0,x1,x2,x3,x4,x5,x6) => x0.createRadialGradient(x1,x2,x3,x4,x5,x6),
      QC: (x0,x1,x2,x3,x4,x5) => x0.arc(x1,x2,x3,x4,x5),
      QD: x0 => x0.changedTouches,
      QE: (x0,x1,x2,x3,x4,x5) => ({method: x0,headers: x1,body: x2,credentials: x3,redirect: x4,signal: x5}),
      QF: (x0,x1,x2,x3,x4) => x0.viewport(x1,x2,x3,x4),
      R: (l, r) => l === r,
      RB: (x0,x1,x2) => x0.addColorStop(x1,x2),
      RC: x0 => x0.height,
      RD: x0 => x0.shiftKey,
      RE: (x0,x1) => globalThis.fetch(x0,x1),
      RF: (x0,x1,x2,x3) => x0.stencilFunc(x1,x2,x3),
      S: (x0,x1) => x0.querySelector(x1),
      SB: x0 => x0.beginPath(),
      SC: x0 => x0.width,
      SD: x0 => x0.ctrlKey,
      SE: (x0,x1) => x0.get(x1),
      SF: x0 => x0.createFramebuffer(),
      T: (x0,x1) => x0.isEnabled(x1),
      TB: (x0,x1,x2) => x0.moveTo(x1,x2),
      TC: x0 => x0.getBoundingClientRect(),
      TD: x0 => x0.altKey,
      TE: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      TF: (x0,x1,x2) => x0.bindFramebuffer(x1,x2),
      U: (x0,x1) => x0.disable(x1),
      UB: b => !!b,
      UC: (x0,x1) => { x0.height = x1 },
      UD: x0 => x0.type,
      UE: (x0,x1) => x0.forEach(x1),
      UF: (x0,x1,x2,x3,x4,x5) => x0.framebufferTexture2D(x1,x2,x3,x4,x5),
      V: (x0,x1,x2,x3) => x0.drawImage(x1,x2,x3),
      VB: (x0,x1,x2,x3,x4,x5,x6) => x0.arc(x1,x2,x3,x4,x5,x6),
      VC: (x0,x1) => { x0.width = x1 },
      VD: x0 => x0.cancelable,
      VE: x0 => x0.name,
      VF: (x0,x1,x2,x3,x4) => x0.framebufferRenderbuffer(x1,x2,x3,x4),
      W: (x0,x1,x2,x3,x4,x5,x6) => x0.texImage2D(x1,x2,x3,x4,x5,x6),
      WB: x0 => x0.fill(),
      WC: x0 => x0.style,
      WD: x0 => new TouchEvent(x0),
      WE: x0 => x0.statusText,
      WF: x0 => x0.createRenderbuffer(),
      X: (x0,x1) => x0.enable(x1),
      XB: (x0,x1,x2,x3,x4) => x0.rect(x1,x2,x3,x4),
      XC: x0 => x0.clientHeight,
      XD: x0 => x0.deltaY,
      XE: x0 => x0.url,
      XF: (x0,x1,x2) => x0.bindRenderbuffer(x1,x2),
      Y: o => o,
      YB: (string, times) => string.repeat(times),
      YC: x0 => x0.clientWidth,
      YD: x0 => x0.deltaX,
      YE: x0 => x0.status,
      YF: (x0,x1,x2,x3,x4) => x0.renderbufferStorage(x1,x2,x3,x4),
      Z: (x0,x1) => x0.getContext(x1),
      ZB: (s) => +s,
      ZC: x0 => x0.top,
      ZD: x0 => x0.shiftKey,
      ZE: x0 => x0.getReader(),
      ZF: (x0,x1,x2,x3,x4) => x0.colorMask(x1,x2,x3,x4),
      a: o => o,
      aB: s => {
        if (!/^\s*[+-]?(?:Infinity|NaN|(?:\.\d+|\d+(?:\.\d*)?)(?:[eE][+-]?\d+)?)\s*$/.test(s)) {
          return NaN;
        }
        return parseFloat(s);
      },
      aC: x0 => x0.clientTop,
      aD: x0 => x0.ctrlKey,
      aE: x0 => x0.read(),
      aF: (x0,x1,x2,x3,x4) => x0.clearColor(x1,x2,x3,x4),
      b: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'boolean') return 1;
        return 2;
      },
      bB: s => s.trim(),
      bC: x0 => x0.left,
      bD: x0 => x0.altKey,
      bE: x0 => x0.value,
      bF: (x0,x1) => x0.clear(x1),
      c: x0 => x0.createTexture(),
      cB: x0 => x0.value,
      cC: x0 => x0.clientLeft,
      cD: x0 => x0.clientY,
      cE: x0 => x0.cancel(),
      cF: x0 => x0.devicePixelRatio,
      d: (x0,x1) => x0.activeTexture(x1),
      dB: () => globalThis.document,
      dC: (c) =>
      queueMicrotask(() => dartInstance.exports.$invokeCallback(c)),
      dD: x0 => x0.clientX,
      dE: x0 => x0.done,
      dF: (x0,x1) => { x0.outline = x1 },
      e: (x0,x1,x2) => x0.bindTexture(x1,x2),
      eB: () => typeof dartUseDateNowForTicks !== "undefined",
      eC: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      eD: x0 => x0.dataTransfer,
      eE: x0 => x0.body,
      eF: x0 => x0.outline,
      f: x0 => x0.getError(),
      fB: () => Date.now(),
      fC: (x0,x1) => x0.requestAnimationFrame(x1),
      fD: x0 => x0.button,
      fE: Function.prototype.call.bind(String.prototype.toLowerCase),
      fF: (x0,x1) => { x0.tabIndex = x1 },
      g: (x0,x1,x2,x3,x4,x5,x6,x7,x8) => x0.texImage2D(x1,x2,x3,x4,x5,x6,x7,x8),
      gB: () => 1000 * performance.now(),
      gC: o => typeof o === 'function' && o[jsWrappedDartFunctionSymbol] === true,
      gD: s => new Date(s * 1000).getTimezoneOffset() * 60,
      gE: Object.is,
      gF: x0 => x0.tabIndex,
      h: (x0,x1,x2,x3) => x0.texParameteri(x1,x2,x3),
      hB: (x0,x1,x2,x3,x4,x5,x6,x7,x8,x9) => x0.drawImage(x1,x2,x3,x4,x5,x6,x7,x8,x9),
      hC: f => f.dartFunction,
      hD: Date.now,
      hE: x0 => x0.headers,
      hF: x0 => x0.unicode,
      i: (x0,x1) => { x0.height = x1 },
      iB: x0 => x0.save(),
      iC: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      iD: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      iE: x0 => x0.signal,
      iF: (x0,x1) => { x0.lastIndex = x1 },
      j: (x0,x1) => { x0.width = x1 },
      jB: (x0,x1,x2) => x0.lineTo(x1,x2),
      jC: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      jD: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      jE: () => ({}),
      jF: x0 => x0.dotAll,
      k: (x0,x1) => x0.createElement(x1),
      kB: x0 => x0.closePath(),
      kC: (p, s, f) => p.then(s, (e) => f(e, e === undefined)),
      kD: x0 => x0.height,
      kE: (o, p, v) => o[p] = v,
      kF: x0 => x0.ignoreCase,
      l: (x0,x1,x2,x3,x4) => x0.drawElements(x1,x2,x3,x4),
      lB: x0 => x0.clip(),
      lC: Function.prototype.call.bind(DataView.prototype.setFloat64),
      lD: x0 => x0.width,
      lE: () => [],
      lF: x0 => x0.multiline,
      m: (x0,x1,x2,x3) => x0.bufferSubData(x1,x2,x3),
      mB: (x0,x1,x2,x3,x4,x5,x6) => x0.transform(x1,x2,x3,x4,x5,x6),
      mC: (o, start, length) => new Float64Array(o.buffer, o.byteOffset + start, length),
      mD: (x0,x1) => { x0.src = x1 },
      mE: (a, i) => a.push(i),
      mF: (o, p, r) => o.replaceAll(p, () => r),
      n: x0 => new Float32Array(x0),
      nB: x0 => x0.restore(),
      nC: Function.prototype.call.bind(DataView.prototype.getFloat64),
      nD: x0 => x0.index,
      nE: x0 => new Int8Array(x0),
      nF: () => {
        return typeof process != "undefined" &&
               Object.prototype.toString.call(process) == "[object process]" &&
               process.platform == "win32"
      },
      o: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      oB: (x0,x1,x2,x3) => x0.uniformMatrix4fv(x1,x2,x3),
      oC: Function.prototype.call.bind(DataView.prototype.setUint32),
      oD: (x0,x1) => x0.exec(x1),
      oE: x0 => new Uint8ClampedArray(x0),
      oF: x0 => x0.pop(),
      p: (t, s) => t.set(s),
      pB: (x0,x1,x2) => x0.uniform1i(x1,x2),
      pC: (o, start, length) => new Uint32Array(o.buffer, o.byteOffset + start, length),
      pD: (x0,x1) => x0[x1],
      pE: x0 => new Uint16Array(x0),
      pF: () => {
        // On browsers return `globalThis.location.href`
        if (globalThis.location != null) {
          return globalThis.location.href;
        }
        return null;
      },
      q: (o) => new DataView(o.buffer, o.byteOffset, o.byteLength),
      qB: (x0,x1,x2,x3,x4,x5,x6) => x0.vertexAttribPointer(x1,x2,x3,x4,x5,x6),
      qC: Function.prototype.call.bind(DataView.prototype.getUint32),
      qD: x0 => x0.length,
      qE: x0 => new Int32Array(x0),
      r: Function.prototype.call.bind(Object.getOwnPropertyDescriptor(DataView.prototype, 'byteLength').get),
      rB: (x0,x1) => x0.useProgram(x1),
      rC: Function.prototype.call.bind(DataView.prototype.setInt32),
      rD: x0 => x0.flags,
      rE: x0 => new Uint32Array(x0),
      s: Function.prototype.call.bind(DataView.prototype.setFloat32),
      sB: (x0,x1,x2) => x0.getProgramParameter(x1,x2),
      sC: (o, start, length) => new Int32Array(o.buffer, o.byteOffset + start, length),
      sD: (s, m) => {
        try {
          return new RegExp(s, m);
        } catch (e) {
          return String(e);
        }
      },
      sE: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      t: (o, start, length) => new Float32Array(o.buffer, o.byteOffset + start, length),
      tB: (x0,x1,x2) => x0.getActiveUniform(x1,x2),
      tC: Function.prototype.call.bind(DataView.prototype.getInt32),
      tD: o => o instanceof RegExp,
      tE: x0 => new Float64Array(x0),
      u: Function.prototype.call.bind(DataView.prototype.getFloat32),
      uB: (x0,x1,x2) => x0.getUniformLocation(x1,x2),
      uC: Function.prototype.call.bind(DataView.prototype.setUint16),
      uD: x0 => x0.src,
      uE: x0 => new ArrayBuffer(x0),
      v: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float32Array) return 1;
        return 2;
      },
      vB: x0 => x0.name,
      vC: (o, start, length) => new Uint16Array(o.buffer, o.byteOffset + start, length),
      vD: (x0,x1,x2,x3) => x0.removeEventListener(x1,x2,x3),
      vE: (x0,x1,x2) => new Uint8Array(x0,x1,x2),
      w: x0 => new Int16Array(x0),
      wB: (x0,x1,x2) => x0.getActiveAttrib(x1,x2),
      wC: Function.prototype.call.bind(DataView.prototype.getUint16),
      wD: x0 => x0.height,
      wE: (x0,x1,x2) => new DataView(x0,x1,x2),
      x: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI16ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      xB: (x0,x1,x2) => x0.getAttribLocation(x1,x2),
      xC: Function.prototype.call.bind(DataView.prototype.setUint8),
      xD: x0 => x0.width,
      xE: (o, p) => o[p],
      y: o => o instanceof Int16Array,
      yB: (x0,x1) => x0.enableVertexAttribArray(x1),
      yC: (o, start, length) => new Uint8ClampedArray(o.buffer, o.byteOffset + start, length),
      yD: x0 => new Blob(x0),
      yE: o => o.byteOffset,
      z: Function.prototype.call.bind(DataView.prototype.setInt16),
      zB: x0 => x0.createProgram(),
      zC: Function.prototype.call.bind(DataView.prototype.getUint8),
      zD: (x0,x1) => x0.createImageBitmap(x1),
      zE: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float64Array) return 1;
        return 2;
      },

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
