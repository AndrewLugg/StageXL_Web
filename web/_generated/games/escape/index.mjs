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
      AC: (x0,x1) => { x0.buffer = x1 },
      AD: Function.prototype.call.bind(DataView.prototype.setFloat32),
      AE: (x0,x1) => x0.disable(x1),
      AF: x0 => x0.getBoundingClientRect(),
      AG: (x0,x1) => x0.useProgram(x1),
      B: s => printToConsole(s),
      BB: x0 => x0.remove(),
      BC: (x0,x1,x2) => x0.setValueAtTime(x1,x2),
      BD: (a, i, v) => a[i] = v,
      BE: (x0,x1,x2,x3) => x0.drawImage(x1,x2,x3),
      BF: x0 => x0.clientHeight,
      BG: (x0,x1,x2) => x0.getProgramParameter(x1,x2),
      C: Function.prototype.call.bind(Number.prototype.toString),
      CB: x0 => x0.offsetTop,
      CC: x0 => x0.gain,
      CD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI8ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      CE: (x0,x1,x2,x3,x4,x5,x6) => x0.texImage2D(x1,x2,x3,x4,x5,x6),
      CF: x0 => x0.clientWidth,
      CG: (x0,x1,x2) => x0.getActiveUniform(x1,x2),
      D: Function.prototype.call.bind(BigInt.prototype.toString),
      DB: (x0,x1) => { x0.verticalAlign = x1 },
      DC: (x0,x1) => x0.stop(x1),
      DD: () => new AbortController(),
      DE: (x0,x1) => x0.enable(x1),
      DF: x0 => x0.top,
      DG: (x0,x1,x2) => x0.getUniformLocation(x1,x2),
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
      EC: x0 => x0.duration,
      ED: (x0,x1,x2,x3,x4,x5) => ({method: x0,headers: x1,body: x2,credentials: x3,redirect: x4,signal: x5}),
      EE: x0 => x0.createTexture(),
      EF: x0 => x0.clientTop,
      EG: x0 => x0.name,
      F: () => new Error().stack,
      FB: (x0,x1) => { x0.height = x1 },
      FC: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      FD: (x0,x1) => globalThis.fetch(x0,x1),
      FE: (x0,x1) => x0.activeTexture(x1),
      FF: x0 => x0.left,
      FG: (x0,x1,x2) => x0.getActiveAttrib(x1,x2),
      G: s => JSON.stringify(s),
      GB: (x0,x1) => { x0.width = x1 },
      GC: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      GD: (x0,x1) => x0.get(x1),
      GE: (x0,x1,x2) => x0.bindTexture(x1,x2),
      GF: x0 => x0.clientLeft,
      GG: (x0,x1,x2) => x0.getAttribLocation(x1,x2),
      H: Function.prototype.call.bind(Number.prototype.toString),
      HB: (x0,x1) => { x0.display = x1 },
      HC: (p, s, f) => p.then(s, (e) => f(e, e === undefined)),
      HD: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      HE: x0 => x0.getError(),
      HF: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      HG: (x0,x1) => x0.enableVertexAttribArray(x1),
      I: Function.prototype.call.bind(String.prototype.indexOf),
      IB: (x0,x1) => { x0.textContent = x1 },
      IC: o => typeof o === 'function' && o[jsWrappedDartFunctionSymbol] === true,
      ID: (x0,x1) => x0.forEach(x1),
      IE: (x0,x1,x2,x3,x4,x5,x6,x7,x8) => x0.texImage2D(x1,x2,x3,x4,x5,x6,x7,x8),
      IF: (x0,x1) => x0.requestAnimationFrame(x1),
      IG: x0 => x0.createProgram(),
      J: (s, p, i) => s.lastIndexOf(p, i),
      JB: (x0,x1) => { x0.font = x1 },
      JC: f => f.dartFunction,
      JD: x0 => x0.name,
      JE: (x0,x1,x2,x3) => x0.texParameteri(x1,x2,x3),
      JF: (x0,x1) => { x0.cursor = x1 },
      JG: (x0,x1,x2) => x0.attachShader(x1,x2),
      K: (exn) => {
        if (exn instanceof Error) {
          return exn.stack;
        } else {
          return null;
        }
      },
      KB: x0 => x0.style,
      KC: Function.prototype.call.bind(Object.getOwnPropertyDescriptor(DataView.prototype, 'byteLength').get),
      KD: x0 => x0.statusText,
      KE: (x0,x1,x2,x3,x4) => x0.drawElements(x1,x2,x3,x4),
      KF: x0 => x0.preventDefault(),
      KG: (x0,x1) => x0.linkProgram(x1),
      L: o => o === undefined,
      LB: (x0,x1,x2,x3,x4) => x0.fillRect(x1,x2,x3,x4),
      LC: o => o.buffer,
      LD: x0 => x0.url,
      LE: (x0,x1,x2,x3) => x0.bufferSubData(x1,x2,x3),
      LF: (x0,x1) => x0.item(x1),
      LG: x0 => x0.isContextLost(),
      M: o => String(o),
      MB: (x0,x1) => { x0.fillStyle = x1 },
      MC: (o) => new DataView(o.buffer, o.byteOffset, o.byteLength),
      MD: x0 => x0.status,
      ME: x0 => x0.height,
      MF: x0 => x0.focus(),
      MG: (x0,x1) => x0.getProgramInfoLog(x1),
      N: (x0,x1) => x0.querySelector(x1),
      NB: (x0,x1) => x0.canPlayType(x1),
      NC: Function.prototype.call.bind(DataView.prototype.getFloat64),
      ND: x0 => x0.cancel(),
      NE: x0 => x0.width,
      NF: x0 => x0.clientY,
      NG: (x0,x1) => x0.createShader(x1),
      O: (c) =>
      queueMicrotask(() => dartInstance.exports.$invokeCallback(c)),
      OB: (x0,x1) => x0.test(x1),
      OC: Function.prototype.call.bind(DataView.prototype.getFloat32),
      OD: x0 => x0.getReader(),
      OE: (x0,x1) => { x0.src = x1 },
      OF: x0 => x0.clientX,
      OG: (x0,x1,x2) => x0.shaderSource(x1,x2),
      P: (l, r) => l === r,
      PB: x0 => x0.userAgent,
      PC: Function.prototype.call.bind(DataView.prototype.getUint32),
      PD: x0 => x0.read(),
      PE: x0 => x0.src,
      PF: x0 => x0.identifier,
      PG: (x0,x1) => x0.compileShader(x1),
      Q: x0 => x0.random(),
      QB: x0 => x0.navigator,
      QC: Function.prototype.call.bind(DataView.prototype.getInt32),
      QD: x0 => x0.value,
      QE: x0 => x0.height,
      QF: x0 => x0.length,
      QG: (x0,x1,x2) => x0.getShaderParameter(x1,x2),
      R: o => o,
      RB: x0 => x0.createGain(),
      RC: Function.prototype.call.bind(DataView.prototype.getUint16),
      RD: x0 => x0.done,
      RE: x0 => x0.width,
      RF: x0 => x0.changedTouches,
      RG: (x0,x1) => x0.getShaderInfoLog(x1),
      S: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'number') return 1;
        return 2;
      },
      SB: (x0,x1) => x0.connect(x1),
      SC: Function.prototype.call.bind(DataView.prototype.getInt16),
      SD: x0 => x0.body,
      SE: x0 => new Blob(x0),
      SF: x0 => x0.shiftKey,
      SG: x0 => x0.createBuffer(),
      T: () => globalThis.Math,
      TB: x0 => x0.destination,
      TC: Function.prototype.call.bind(DataView.prototype.getUint8),
      TD: Function.prototype.call.bind(String.prototype.toLowerCase),
      TE: (x0,x1) => x0.createImageBitmap(x1),
      TF: x0 => x0.ctrlKey,
      TG: (x0,x1,x2) => x0.bindBuffer(x1,x2),
      U: (o, p, r) => o.replace(p, () => r),
      UB: () => new AudioContext(),
      UC: Function.prototype.call.bind(DataView.prototype.getInt8),
      UD: Object.is,
      UE: o => [o],
      UF: x0 => x0.altKey,
      UG: (x0,x1,x2,x3) => x0.bufferData(x1,x2,x3),
      V: (x0,x1) => { x0.lastIndex = x1 },
      VB: (o, p) => p in o,
      VC: (o, i) => o[i],
      VD: o => {
        if (o === null || o === undefined) return 0;
        if (typeof(o) === 'string') return 1;
        return 2;
      },
      VE: (o0, o1) => [o0, o1],
      VF: x0 => x0.type,
      VG: (x0,x1) => x0.blendEquation(x1),
      W: o => o,
      WB: () => globalThis.window,
      WC: o => o.length,
      WD: x0 => x0.headers,
      WE: (o0, o1, o2) => [o0, o1, o2],
      WF: x0 => x0.cancelable,
      WG: (x0,x1,x2,x3,x4) => x0.viewport(x1,x2,x3,x4),
      X: (s, m) => {
        try {
          return new RegExp(s, m);
        } catch (e) {
          return String(e);
        }
      },
      XB: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      XC: o => {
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
      XD: x0 => x0.signal,
      XE: (o0, o1, o2, o3) => [o0, o1, o2, o3],
      XF: x0 => new TouchEvent(x0),
      XG: (x0,x1,x2) => x0.bindFramebuffer(x1,x2),
      Y: o => o instanceof RegExp,
      YB: b => !!b,
      YC: x0 => new ArrayBuffer(x0),
      YD: x0 => new Uint8Array(x0),
      YE: (s) => +s,
      YF: x0 => x0.deltaY,
      YG: (x0,x1,x2,x3) => x0.stencilFunc(x1,x2,x3),
      Z: (string, times) => string.repeat(times),
      ZB: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      ZC: (x0,x1,x2) => new Uint8Array(x0,x1,x2),
      ZD: () => ({}),
      ZE: s => {
        if (!/^\s*[+-]?(?:Infinity|NaN|(?:\.\d+|\d+(?:\.\d*)?)(?:[eE][+-]?\d+)?)\s*$/.test(s)) {
          return NaN;
        }
        return parseFloat(s);
      },
      ZF: x0 => x0.deltaX,
      ZG: (x0,x1,x2,x3,x4) => x0.scissor(x1,x2,x3,x4),
      a: o => o,
      aB: x0 => x0.pause(),
      aC: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI8ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      aD: (o, p, v) => o[p] = v,
      aE: s => s.trim(),
      aF: x0 => x0.shiftKey,
      aG: x0 => x0.createFramebuffer(),
      b: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'boolean') return 1;
        return 2;
      },
      bB: (handle) => clearTimeout(handle),
      bC: (x0,x1,x2) => new DataView(x0,x1,x2),
      bD: () => [],
      bE: (decoder, codeUnits) => decoder.decode(codeUnits),
      bF: x0 => x0.ctrlKey,
      bG: (x0,x1,x2,x3,x4,x5) => x0.framebufferTexture2D(x1,x2,x3,x4,x5),
      c: x0 => x0.dotAll,
      cB: (x0,x1,x2,x3) => x0.removeEventListener(x1,x2,x3),
      cC: (o, p) => o[p],
      cD: (a, i) => a.push(i),
      cE: () => new TextDecoder("utf-8", {fatal: true}),
      cF: x0 => x0.altKey,
      cG: (x0,x1,x2,x3,x4) => x0.framebufferRenderbuffer(x1,x2,x3,x4),
      d: x0 => x0.unicode,
      dB: (x0,x1) => { x0.currentTime = x1 },
      dC: Function.prototype.call.bind(DataView.prototype.setInt32),
      dD: x0 => new Int8Array(x0),
      dE: () => new TextDecoder("utf-8", {fatal: false}),
      dF: x0 => x0.clientY,
      dG: x0 => x0.createRenderbuffer(),
      e: x0 => x0.ignoreCase,
      eB: x0 => x0.currentTime,
      eC: Function.prototype.call.bind(DataView.prototype.setUint32),
      eD: x0 => new Uint8ClampedArray(x0),
      eE: () => {
        return typeof process != "undefined" &&
               Object.prototype.toString.call(process) == "[object process]" &&
               process.platform == "win32"
      },
      eF: x0 => x0.clientX,
      eG: (x0,x1,x2) => x0.bindRenderbuffer(x1,x2),
      f: x0 => x0.multiline,
      fB: (o, c) => o instanceof c,
      fC: Function.prototype.call.bind(DataView.prototype.setInt16),
      fD: x0 => new Int16Array(x0),
      fE: () => {
        // On browsers return `globalThis.location.href`
        if (globalThis.location != null) {
          return globalThis.location.href;
        }
        return null;
      },
      fF: x0 => x0.dataTransfer,
      fG: (x0,x1,x2,x3,x4) => x0.renderbufferStorage(x1,x2,x3,x4),
      g: (o, p, r) => o.replaceAll(p, () => r),
      gB: (o, p) => o[p],
      gC: Function.prototype.call.bind(DataView.prototype.setUint16),
      gD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI16ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      gE: x0 => x0.pop(),
      gF: x0 => x0.button,
      gG: (x0,x1,x2,x3) => x0.stencilOp(x1,x2,x3),
      h: (x0,x1,x2,x3,x4,x5,x6) => x0.setTransform(x1,x2,x3,x4,x5,x6),
      hB: () => globalThis,
      hC: Function.prototype.call.bind(DataView.prototype.setUint8),
      hD: x0 => new Uint16Array(x0),
      hE: (d, digits) => d.toFixed(digits),
      hF: s => new Date(s * 1000).getTimezoneOffset() * 60,
      hG: (x0,x1,x2,x3,x4) => x0.colorMask(x1,x2,x3,x4),
      i: (x0,x1) => x0.measureText(x1),
      iB: x0 => x0.target,
      iC: Function.prototype.call.bind(DataView.prototype.setInt8),
      iD: x0 => new Int32Array(x0),
      iE: x0 => x0.devicePixelRatio,
      iF: Date.now,
      iG: (x0,x1,x2,x3,x4) => x0.clearColor(x1,x2,x3,x4),
      j: x0 => x0.width,
      jB: x0 => x0.play(),
      jC: (t, s) => t.set(s),
      jD: x0 => new Uint32Array(x0),
      jE: () => typeof dartUseDateNowForTicks !== "undefined",
      jF: (x0,x1) => { x0.globalCompositeOperation = x1 },
      jG: (x0,x1) => x0.clear(x1),
      k: (x0,x1) => { x0.textBaseline = x1 },
      kB: (ms, c) =>
      setTimeout(() => dartInstance.exports.$invokeCallback(c),ms),
      kC: (o, start, length) => new Float64Array(o.buffer, o.byteOffset + start, length),
      kD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      kE: () => Date.now(),
      kF: (x0,x1,x2) => x0.moveTo(x1,x2),
      kG: (x0,x1) => { x0.outline = x1 },
      l: (x0,x1) => { x0.textAlign = x1 },
      lB: (x0,x1) => { x0.volume = x1 },
      lC: (o, start, length) => new Float32Array(o.buffer, o.byteOffset + start, length),
      lD: x0 => new Float32Array(x0),
      lE: () => 1000 * performance.now(),
      lF: (x0,x1,x2) => x0.lineTo(x1,x2),
      lG: x0 => x0.outline,
      m: (x0,x1) => { x0.font = x1 },
      mB: (x0,x1) => x0.cloneNode(x1),
      mC: (o, start, length) => new Int32Array(o.buffer, o.byteOffset + start, length),
      mD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      mE: x0 => x0.save(),
      mF: x0 => x0.closePath(),
      mG: (x0,x1) => { x0.tabIndex = x1 },
      n: (x0,x1) => x0.exec(x1),
      nB: x0 => x0.readyState,
      nC: (o, start, length) => new Uint32Array(o.buffer, o.byteOffset + start, length),
      nD: x0 => new Float64Array(x0),
      nE: x0 => x0.beginPath(),
      nF: x0 => x0.fill(),
      nG: x0 => x0.tabIndex,
      o: x0 => x0.length,
      oB: x0 => x0.duration,
      oC: (o, start, length) => new Int16Array(o.buffer, o.byteOffset + start, length),
      oD: x0 => new Array(x0),
      oE: (x0,x1,x2,x3,x4) => x0.rect(x1,x2,x3,x4),
      oF: (x0,x1,x2,x3,x4,x5,x6,x7,x8,x9) => x0.drawImage(x1,x2,x3,x4,x5,x6,x7,x8,x9),
      oG: (x0,x1,x2,x3) => x0.createBuffer(x1,x2,x3),
      p: (string, token) => string.split(token),
      pB: (x0,x1) => x0.appendChild(x1),
      pC: (o, start, length) => new Uint16Array(o.buffer, o.byteOffset + start, length),
      pD: (x0,x1,x2) => { x0[x1] = x2 },
      pE: x0 => x0.clip(),
      pF: (x0,x1,x2,x3,x4,x5,x6) => x0.transform(x1,x2,x3,x4,x5,x6),
      pG: (x0,x1) => x0.start(x1),
      q: o => o instanceof Array,
      qB: x0 => x0.load(),
      qC: (o, start, length) => new Uint8ClampedArray(o.buffer, o.byteOffset + start, length),
      qD: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float64Array) return 1;
        return 2;
      },
      qE: (x0,x1,x2,x3) => x0.strokeText(x1,x2,x3),
      qF: x0 => x0.height,
      qG: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      r: (a, i) => a[i],
      rB: (x0,x1) => { x0.src = x1 },
      rC: (o, start, length) => new Int8Array(o.buffer, o.byteOffset + start, length),
      rD: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float32Array) return 1;
        return 2;
      },
      rE: (x0,x1,x2,x3) => x0.fillText(x1,x2,x3),
      rF: x0 => x0.width,
      rG: () => globalThis.document,
      s: a => a.length,
      sB: (x0,x1) => { x0.preload = x1 },
      sC: (o, start, length) => new Uint8Array(o.buffer, o.byteOffset + start, length),
      sD: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint32Array) return 1;
        return 2;
      },
      sE: x0 => x0.restore(),
      sF: (x0,x1,x2) => x0.pixelStorei(x1,x2),
      t: x0 => x0.index,
      tB: x0 => x0.error,
      tC: (b, o) => new DataView(b, o),
      tD: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int32Array) return 1;
        return 2;
      },
      tE: (x0,x1) => { x0.strokeStyle = x1 },
      tF: (x0,x1,x2) => x0.blendFunc(x1,x2),
      u: (x0,x1) => x0[x1],
      uB: x0 => x0.src,
      uC: (b, o, l) => new DataView(b, o, l),
      uD: o => o instanceof Uint16Array,
      uE: (x0,x1) => { x0.lineWidth = x1 },
      uF: (x0,x1,x2) => x0.getContext(x1,x2),
      v: x0 => x0.flags,
      vB: (x0,x1) => x0.decodeAudioData(x1),
      vC: o => o.byteOffset,
      vD: o => o instanceof Int16Array,
      vE: (x0,x1) => { x0.lineJoin = x1 },
      vF: (x0,x1,x2,x3) => x0.uniform2f(x1,x2,x3),
      w: (x0,x1) => x0.getContext(x1),
      wB: x0 => x0.createBufferSource(),
      wC: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint8Array) return 1;
        return 2;
      },
      wD: o => o instanceof Uint8ClampedArray,
      wE: (x0,x1) => { x0.lineCap = x1 },
      wF: (x0,x1,x2,x3,x4,x5) => x0.uniform4f(x1,x2,x3,x4,x5),
      x: (x0,x1) => { x0.height = x1 },
      xB: (x0,x1,x2,x3) => x0.start(x1,x2,x3),
      xC: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof ArrayBuffer) return 1;
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
          return 2;
        }
        return 3;
      },
      xD: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int8Array) return 1;
        return 2;
      },
      xE: (x0,x1) => { x0.globalAlpha = x1 },
      xF: (x0,x1,x2,x3) => x0.uniformMatrix4fv(x1,x2,x3),
      y: (x0,x1) => { x0.width = x1 },
      yB: x0 => x0.currentTime,
      yC: x0 => x0.abort(),
      yD: s => s.toUpperCase(),
      yE: (x0,x1,x2,x3,x4) => x0.clearRect(x1,x2,x3,x4),
      yF: (x0,x1,x2) => x0.uniform1i(x1,x2),
      z: (x0,x1) => x0.createElement(x1),
      zB: (x0,x1) => { x0.loop = x1 },
      zC: Function.prototype.call.bind(DataView.prototype.setFloat64),
      zD: (x0,x1) => x0.isEnabled(x1),
      zE: (x0,x1,x2,x3,x4,x5) => x0.drawImage(x1,x2,x3,x4,x5),
      zF: (x0,x1,x2,x3,x4,x5,x6) => x0.vertexAttribPointer(x1,x2,x3,x4,x5,x6),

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
