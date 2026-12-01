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
            AB: (decoder, codeUnits) => decoder.decode(codeUnits),
      AC: (b, o) => new DataView(b, o),
      AD: o => o instanceof Uint16Array,
      AE: x0 => x0.clientX,
      AF: (x0,x1,x2,x3) => x0.stencilFunc(x1,x2,x3),
      B: s => printToConsole(s),
      BB: (o, start, length) => new Uint8Array(o.buffer, o.byteOffset + start, length),
      BC: (b, o, l) => new DataView(b, o, l),
      BD: o => o instanceof Int16Array,
      BE: x0 => x0.dataTransfer,
      BF: x0 => x0.createFramebuffer(),
      C: Function.prototype.call.bind(Number.prototype.toString),
      CB: () => new TextDecoder("utf-8", {fatal: true}),
      CC: () => new AbortController(),
      CD: o => o instanceof Uint8ClampedArray,
      CE: (o, c) => o instanceof c,
      CF: (x0,x1,x2) => x0.bindFramebuffer(x1,x2),
      D: Function.prototype.call.bind(BigInt.prototype.toString),
      DB: () => new TextDecoder("utf-8", {fatal: false}),
      DC: (x0,x1,x2,x3,x4,x5) => ({method: x0,headers: x1,body: x2,credentials: x3,redirect: x4,signal: x5}),
      DD: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int8Array) return 1;
        return 2;
      },
      DE: () => globalThis,
      DF: (x0,x1,x2,x3,x4,x5) => x0.framebufferTexture2D(x1,x2,x3,x4,x5),
      E: (exn) => {
        let stackString = exn.toString();
        let frames = stackString.split('\n');
        let drop = 4;
        if (frames[0].startsWith('Error')) {
            drop += 1;
        }
        return frames.slice(drop).join('\n');
      },
      EB: x0 => x0.input,
      EC: (x0,x1) => globalThis.fetch(x0,x1),
      ED: (x0,x1) => { x0.textContent = x1 },
      EE: x0 => x0.button,
      EF: (x0,x1,x2,x3,x4) => x0.framebufferRenderbuffer(x1,x2,x3,x4),
      F: () => new Error().stack,
      FB: s => s.trimRight(),
      FC: (x0,x1) => x0.get(x1),
      FD: () => globalThis.document,
      FE: s => new Date(s * 1000).getTimezoneOffset() * 60,
      FF: x0 => x0.createRenderbuffer(),
      G: s => JSON.stringify(s),
      GB: (o, p) => p in o,
      GC: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      GD: (x0,x1) => x0.add(x1),
      GE: Date.now,
      GF: (x0,x1,x2) => x0.bindRenderbuffer(x1,x2),
      H: Function.prototype.call.bind(Number.prototype.toString),
      HB: o => typeof o === 'function' && o[jsWrappedDartFunctionSymbol] === true,
      HC: (x0,x1) => x0.forEach(x1),
      HD: () => typeof dartUseDateNowForTicks !== "undefined",
      HE: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      HF: (x0,x1,x2,x3,x4) => x0.renderbufferStorage(x1,x2,x3,x4),
      I: Function.prototype.call.bind(String.prototype.indexOf),
      IB: f => f.dartFunction,
      IC: x0 => x0.name,
      ID: () => Date.now(),
      IE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      IF: (x0,x1,x2,x3,x4) => x0.colorMask(x1,x2,x3,x4),
      J: (s, p, i) => s.lastIndexOf(p, i),
      JB: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      JC: x0 => x0.statusText,
      JD: () => 1000 * performance.now(),
      JE: (x0,x1,x2,x3) => x0.texParameteri(x1,x2,x3),
      JF: (x0,x1,x2,x3,x4) => x0.clearColor(x1,x2,x3,x4),
      K: (exn) => {
        if (exn instanceof Error) {
          return exn.stack;
        } else {
          return null;
        }
      },
      KB: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      KC: x0 => x0.url,
      KD: x0 => x0.getBoundingClientRect(),
      KE: x0 => x0.createTexture(),
      KF: (x0,x1) => x0.clear(x1),
      L: o => o === undefined,
      LB: (p, s, f) => p.then(s, (e) => f(e, e === undefined)),
      LC: x0 => x0.status,
      LD: (x0,x1) => { x0.width = x1 },
      LE: (x0,x1) => x0.activeTexture(x1),
      LF: (x0,x1,x2,x3,x4,x5,x6) => x0.vertexAttribPointer(x1,x2,x3,x4,x5,x6),
      M: o => String(o),
      MB: Function.prototype.call.bind(Object.getOwnPropertyDescriptor(DataView.prototype, 'byteLength').get),
      MC: x0 => x0.getReader(),
      MD: x0 => x0.clientHeight,
      ME: (x0,x1,x2) => x0.bindTexture(x1,x2),
      MF: (x0,x1) => x0.useProgram(x1),
      N: (x0,x1) => x0.querySelector(x1),
      NB: o => o.buffer,
      NC: x0 => x0.read(),
      ND: x0 => x0.clientWidth,
      NE: (x0,x1) => x0.isEnabled(x1),
      NF: (x0,x1,x2) => x0.getProgramParameter(x1,x2),
      O: (x0,x1,x2) => x0.setAttribute(x1,x2),
      OB: (o) => new DataView(o.buffer, o.byteOffset, o.byteLength),
      OC: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint8Array) return 1;
        return 2;
      },
      OD: x0 => x0.top,
      OE: (x0,x1) => x0.disable(x1),
      OF: (x0,x1,x2) => x0.getActiveUniform(x1,x2),
      P: (x0,x1) => x0.removeAttribute(x1),
      PB: (o, start, length) => new Float64Array(o.buffer, o.byteOffset + start, length),
      PC: x0 => x0.value,
      PD: x0 => x0.clientTop,
      PE: (x0,x1,x2,x3,x4,x5,x6) => x0.texImage2D(x1,x2,x3,x4,x5,x6),
      PF: (x0,x1,x2) => x0.getUniformLocation(x1,x2),
      Q: (x0,x1) => x0.appendChild(x1),
      QB: Function.prototype.call.bind(DataView.prototype.setFloat64),
      QC: x0 => x0.cancel(),
      QD: x0 => x0.left,
      QE: x0 => x0.getError(),
      QF: x0 => x0.name,
      R: (c) =>
      queueMicrotask(() => dartInstance.exports.$invokeCallback(c)),
      RB: Function.prototype.call.bind(DataView.prototype.getFloat64),
      RC: x0 => x0.done,
      RD: x0 => x0.clientLeft,
      RE: (x0,x1,x2,x3,x4,x5,x6,x7,x8) => x0.texImage2D(x1,x2,x3,x4,x5,x6,x7,x8),
      RF: (x0,x1,x2) => x0.getActiveAttrib(x1,x2),
      S: (x0,x1) => { x0.src = x1 },
      SB: (o, start, length) => new Float32Array(o.buffer, o.byteOffset + start, length),
      SC: x0 => x0.body,
      SD: x0 => x0.beginPath(),
      SE: (x0,x1,x2,x3) => x0.drawImage(x1,x2,x3),
      SF: (x0,x1,x2) => x0.getAttribLocation(x1,x2),
      T: (x0,x1) => x0.createElement(x1),
      TB: Function.prototype.call.bind(DataView.prototype.setFloat32),
      TC: o => {
        if (o === null || o === undefined) return 0;
        if (typeof(o) === 'string') return 1;
        return 2;
      },
      TD: (x0,x1) => { x0.globalAlpha = x1 },
      TE: (x0,x1) => x0.enable(x1),
      TF: (x0,x1) => x0.enableVertexAttribArray(x1),
      U: x0 => x0.body,
      UB: Function.prototype.call.bind(DataView.prototype.getFloat32),
      UC: x0 => x0.headers,
      UD: (x0,x1,x2,x3,x4,x5,x6) => x0.setTransform(x1,x2,x3,x4,x5,x6),
      UE: (x0,x1) => x0.getContext(x1),
      UF: x0 => x0.createProgram(),
      V: (x0,x1) => { x0.innerHTML = x1 },
      VB: (o, start, length) => new Uint32Array(o.buffer, o.byteOffset + start, length),
      VC: x0 => x0.signal,
      VD: x0 => x0.closePath(),
      VE: (x0,x1,x2,x3,x4) => x0.drawElements(x1,x2,x3,x4),
      VF: (x0,x1,x2) => x0.attachShader(x1,x2),
      W: (o, p, r) => o.replace(p, () => r),
      WB: Function.prototype.call.bind(DataView.prototype.setUint32),
      WC: x0 => new Uint8Array(x0),
      WD: x0 => x0.fill(),
      WE: (x0,x1,x2,x3) => x0.bufferSubData(x1,x2,x3),
      WF: (x0,x1) => x0.linkProgram(x1),
      X: (x0,x1) => { x0.lastIndex = x1 },
      XB: Function.prototype.call.bind(DataView.prototype.getUint32),
      XC: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI8ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      XD: (x0,x1) => { x0.fillStyle = x1 },
      XE: x0 => x0.height,
      XF: x0 => x0.isContextLost(),
      Y: o => o,
      YB: (o, start, length) => new Int32Array(o.buffer, o.byteOffset + start, length),
      YC: (t, s) => t.set(s),
      YD: (x0,x1,x2) => x0.lineTo(x1,x2),
      YE: x0 => x0.width,
      YF: (x0,x1) => x0.getProgramInfoLog(x1),
      Z: (s, m) => {
        try {
          return new RegExp(s, m);
        } catch (e) {
          return String(e);
        }
      },
      ZB: Function.prototype.call.bind(DataView.prototype.setInt32),
      ZC: () => ({}),
      ZD: (x0,x1,x2) => x0.moveTo(x1,x2),
      ZE: (x0,x1) => { x0.src = x1 },
      ZF: (x0,x1) => x0.createShader(x1),
      a: o => o instanceof RegExp,
      aB: Function.prototype.call.bind(DataView.prototype.getInt32),
      aC: (o, p, v) => o[p] = v,
      aD: x0 => x0.stroke(),
      aE: x0 => x0.src,
      aF: (x0,x1,x2) => x0.shaderSource(x1,x2),
      b: (string, times) => string.repeat(times),
      bB: (o, start, length) => new Uint16Array(o.buffer, o.byteOffset + start, length),
      bC: () => [],
      bD: (x0,x1) => { x0.lineCap = x1 },
      bE: (x0,x1,x2,x3) => x0.removeEventListener(x1,x2,x3),
      bF: (x0,x1) => x0.compileShader(x1),
      c: o => o,
      cB: Function.prototype.call.bind(DataView.prototype.setUint16),
      cC: (a, i) => a.push(i),
      cD: (x0,x1) => { x0.lineJoin = x1 },
      cE: x0 => x0.height,
      cF: (x0,x1,x2) => x0.getShaderParameter(x1,x2),
      d: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'boolean') return 1;
        return 2;
      },
      dB: Function.prototype.call.bind(DataView.prototype.getUint16),
      dC: b => !!b,
      dD: (x0,x1) => { x0.lineWidth = x1 },
      dE: x0 => x0.width,
      dF: (x0,x1) => x0.getShaderInfoLog(x1),
      e: x0 => x0.dotAll,
      eB: (o, start, length) => new Int16Array(o.buffer, o.byteOffset + start, length),
      eC: x0 => new Int8Array(x0),
      eD: (x0,x1) => { x0.strokeStyle = x1 },
      eE: x0 => new Blob(x0),
      eF: x0 => x0.createBuffer(),
      f: x0 => x0.unicode,
      fB: Function.prototype.call.bind(DataView.prototype.setInt16),
      fC: x0 => new Uint8ClampedArray(x0),
      fD: (x0,x1) => { x0.cursor = x1 },
      fE: (x0,x1) => x0.createImageBitmap(x1),
      fF: (x0,x1,x2) => x0.bindBuffer(x1,x2),
      g: x0 => x0.ignoreCase,
      gB: Function.prototype.call.bind(DataView.prototype.getInt16),
      gC: x0 => new Int16Array(x0),
      gD: x0 => x0.preventDefault(),
      gE: o => [o],
      gF: (x0,x1,x2,x3) => x0.bufferData(x1,x2,x3),
      h: x0 => x0.multiline,
      hB: (o, start, length) => new Uint8ClampedArray(o.buffer, o.byteOffset + start, length),
      hC: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI16ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      hD: (x0,x1) => x0.item(x1),
      hE: (o0, o1) => [o0, o1],
      hF: (x0,x1,x2) => x0.uniform1i(x1,x2),
      i: (o, p, r) => o.replaceAll(p, () => r),
      iB: Function.prototype.call.bind(DataView.prototype.setUint8),
      iC: x0 => new Uint16Array(x0),
      iD: x0 => x0.focus(),
      iE: (o0, o1, o2) => [o0, o1, o2],
      iF: x0 => x0.devicePixelRatio,
      j: (l, r) => l === r,
      jB: Function.prototype.call.bind(DataView.prototype.getUint8),
      jC: x0 => new Int32Array(x0),
      jD: x0 => x0.clientY,
      jE: (o0, o1, o2, o3) => [o0, o1, o2, o3],
      jF: (x0,x1) => { x0.outline = x1 },
      k: Function.prototype.call.bind(String.prototype.toLowerCase),
      kB: (o, start, length) => new Int8Array(o.buffer, o.byteOffset + start, length),
      kC: x0 => new Uint32Array(x0),
      kD: x0 => x0.clientX,
      kE: () => globalThis.window,
      kF: x0 => x0.outline,
      l: Object.is,
      lB: Function.prototype.call.bind(DataView.prototype.setInt8),
      lC: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      lD: x0 => x0.identifier,
      lE: (o, p) => p in o,
      lF: (x0,x1) => { x0.tabIndex = x1 },
      m: x0 => x0.random(),
      mB: Function.prototype.call.bind(DataView.prototype.getInt8),
      mC: x0 => new Float32Array(x0),
      mD: x0 => x0.length,
      mE: (d, digits) => d.toFixed(digits),
      mF: x0 => x0.tabIndex,
      n: o => o,
      nB: (o, i) => o[i],
      nC: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      nD: x0 => x0.changedTouches,
      nE: s => {
        if (!/^\s*[+-]?(?:Infinity|NaN|(?:\.\d+|\d+(?:\.\d*)?)(?:[eE][+-]?\d+)?)\s*$/.test(s)) {
          return NaN;
        }
        return parseFloat(s);
      },
      nF: (x0,x1) => { x0.top = x1 },
      o: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'number') return 1;
        return 2;
      },
      oB: o => o.length,
      oC: x0 => new Float64Array(x0),
      oD: x0 => x0.shiftKey,
      oE: (x0,x1,x2,x3,x4,x5,x6,x7,x8,x9) => x0.drawImage(x1,x2,x3,x4,x5,x6,x7,x8,x9),
      oF: (x0,x1) => { x0.zIndex = x1 },
      p: () => globalThis.Math,
      pB: o => {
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
      pC: x0 => new ArrayBuffer(x0),
      pD: x0 => x0.ctrlKey,
      pE: (x0,x1) => { x0.globalCompositeOperation = x1 },
      pF: (x0,x1) => { x0.position = x1 },
      q: s => s.trimLeft(),
      qB: (o, p) => o[p],
      qC: (x0,x1,x2) => new Uint8Array(x0,x1,x2),
      qD: x0 => x0.altKey,
      qE: (x0,x1,x2,x3,x4) => x0.clearRect(x1,x2,x3,x4),
      qF: (x0,x1) => { x0.height = x1 },
      r: (x0,x1) => x0.test(x1),
      rB: x0 => x0.groups,
      rC: (x0,x1,x2) => new DataView(x0,x1,x2),
      rD: x0 => x0.type,
      rE: (x0,x1,x2,x3,x4) => x0.fillRect(x1,x2,x3,x4),
      rF: (x0,x1) => { x0.width = x1 },
      s: x0 => x0.index,
      sB: (string, token) => string.split(token),
      sC: (o, p) => o[p],
      sD: x0 => x0.cancelable,
      sE: x0 => x0.height,
      sF: (x0,x1) => { x0.height = x1 },
      t: (x0,x1) => x0[x1],
      tB: o => o instanceof Array,
      tC: x0 => new Array(x0),
      tD: x0 => new TouchEvent(x0),
      tE: x0 => x0.width,
      tF: x0 => x0.style,
      u: (x0,x1) => x0.exec(x1),
      uB: (a, i) => a[i],
      uC: (x0,x1,x2) => { x0[x1] = x2 },
      uD: x0 => x0.deltaY,
      uE: (x0,x1,x2) => x0.pixelStorei(x1,x2),
      uF: x0 => x0.classList,
      v: x0 => x0.flags,
      vB: (a, i, v) => a[i] = v,
      vC: o => o.byteOffset,
      vD: x0 => x0.deltaX,
      vE: (x0,x1,x2) => x0.blendFunc(x1,x2),
      vF: () => {
        // On browsers return `globalThis.location.href`
        if (globalThis.location != null) {
          return globalThis.location.href;
        }
        return null;
      },
      w: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI8ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      wB: a => a.length,
      wC: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float64Array) return 1;
        return 2;
      },
      wD: x0 => x0.shiftKey,
      wE: (x0,x1,x2) => x0.getContext(x1,x2),
      x: s => s.trim(),
      xB: () => {
        return typeof process != "undefined" &&
               Object.prototype.toString.call(process) == "[object process]" &&
               process.platform == "win32"
      },
      xC: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float32Array) return 1;
        return 2;
      },
      xD: x0 => x0.ctrlKey,
      xE: (x0,x1) => x0.blendEquation(x1),
      y: x0 => x0.length,
      yB: s => s.toUpperCase(),
      yC: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint32Array) return 1;
        return 2;
      },
      yD: x0 => x0.altKey,
      yE: (x0,x1,x2,x3) => x0.uniformMatrix4fv(x1,x2,x3),
      z: x0 => x0.pop(),
      zB: x0 => x0.abort(),
      zC: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int32Array) return 1;
        return 2;
      },
      zD: x0 => x0.clientY,
      zE: (x0,x1,x2,x3,x4) => x0.viewport(x1,x2,x3,x4),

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
