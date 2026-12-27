/* AMUDDU : le moteur de traduction, dans son propre fil pour ne jamais bloquer l'écran. Rien ne sort du téléphone.
   Moteur : fxtranslate 0.5.1, © Mozilla et contributeurs, licence MPL-2.0 (https://github.com/gregtatum/translations).
   Modèles : Firefox Translations, © Mozilla, licence MPL-2.0. Ce fichier est fait par build_trad.js. */
"use strict";
let wasm;
class Translator {
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        TranslatorFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_translator_free(ptr, 0);
    }
    backend() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.translator_backend(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    linearMemoryBytes() {
        const ret = wasm.translator_linearMemoryBytes(this.__wbg_ptr);
        return ret;
    }
    constructor(model, src_vocab, trg_vocab, shortlist) {
        const ptr0 = passArray8ToWasm0(model, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ptr1 = passArray8ToWasm0(src_vocab, wasm.__wbindgen_malloc);
        const len1 = WASM_VECTOR_LEN;
        const ptr2 = passArray8ToWasm0(trg_vocab, wasm.__wbindgen_malloc);
        const len2 = WASM_VECTOR_LEN;
        var ptr3 = isLikeNone(shortlist) ? 0 : passArray8ToWasm0(shortlist, wasm.__wbindgen_malloc);
        var len3 = WASM_VECTOR_LEN;
        const ret = wasm.translator_new(ptr0, len0, ptr1, len1, ptr2, len2, ptr3, len3);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        this.__wbg_ptr = ret[0];
        TranslatorFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
    translate(text) {
        let deferred2_0;
        let deferred2_1;
        try {
            const ptr0 = passStringToWasm0(text, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len0 = WASM_VECTOR_LEN;
            const ret = wasm.translator_translate(this.__wbg_ptr, ptr0, len0);
            deferred2_0 = ret[0];
            deferred2_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred2_0, deferred2_1, 1);
        }
    }
    translateBlockPhased(block, on_phase) {
        let deferred2_0;
        let deferred2_1;
        try {
            const ptr0 = passStringToWasm0(block, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len0 = WASM_VECTOR_LEN;
            const ret = wasm.translator_translateBlockPhased(this.__wbg_ptr, ptr0, len0, on_phase);
            deferred2_0 = ret[0];
            deferred2_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred2_0, deferred2_1, 1);
        }
    }
    translate_long(text) {
        let deferred2_0;
        let deferred2_1;
        try {
            const ptr0 = passStringToWasm0(text, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len0 = WASM_VECTOR_LEN;
            const ret = wasm.translator_translate_long(this.__wbg_ptr, ptr0, len0);
            deferred2_0 = ret[0];
            deferred2_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred2_0, deferred2_1, 1);
        }
    }
}
function __wbg_get_imports() {
    const import0 = {
        __proto__: null,
        __wbg_Error_92b29b0548f8b746: function(arg0, arg1) {
            const ret = Error(getStringFromWasm0(arg0, arg1));
            return ret;
        },
        __wbg___wbindgen_throw_344f42d3211c4765: function(arg0, arg1) {
            throw new Error(getStringFromWasm0(arg0, arg1));
        },
        __wbg_call_a6e5c5dce5018821: function() { return handleError(function (arg0, arg1, arg2) {
            const ret = arg0.call(arg1, arg2);
            return ret;
        }, arguments); },
        __wbg_error_a6fa202b58aa1cd3: function(arg0, arg1) {
            let deferred0_0;
            let deferred0_1;
            try {
                deferred0_0 = arg0;
                deferred0_1 = arg1;
                console.error(getStringFromWasm0(arg0, arg1));
            } finally {
                wasm.__wbindgen_free(deferred0_0, deferred0_1, 1);
            }
        },
        __wbg_new_227d7c05414eb861: function() {
            const ret = new Error();
            return ret;
        },
        __wbg_stack_3b0d974bbf31e44f: function(arg0, arg1) {
            const ret = arg1.stack;
            const ptr1 = passStringToWasm0(ret, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len1 = WASM_VECTOR_LEN;
            getDataViewMemory0().setInt32(arg0 + 4 * 1, len1, true);
            getDataViewMemory0().setInt32(arg0 + 4 * 0, ptr1, true);
        },
        __wbindgen_cast_0000000000000001: function(arg0, arg1) {
            // Cast intrinsic for `Ref(String) -> Externref`.
            const ret = getStringFromWasm0(arg0, arg1);
            return ret;
        },
        __wbindgen_init_externref_table: function() {
            const table = wasm.__wbindgen_externrefs;
            const offset = table.grow(4);
            table.set(0, undefined);
            table.set(offset + 0, undefined);
            table.set(offset + 1, null);
            table.set(offset + 2, true);
            table.set(offset + 3, false);
        },
    };
    return {
        __proto__: null,
        "./fxtranslate_wasm_bg.js": import0,
    };
}
const TranslatorFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_translator_free(ptr, 1));
function addToExternrefTable0(obj) {
    const idx = wasm.__externref_table_alloc();
    wasm.__wbindgen_externrefs.set(idx, obj);
    return idx;
}
function getArrayU8FromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return getUint8ArrayMemory0().subarray(ptr / 1, ptr / 1 + len);
}
let cachedDataViewMemory0 = null;
function getDataViewMemory0() {
    if (cachedDataViewMemory0 === null || cachedDataViewMemory0.buffer.detached === true || (cachedDataViewMemory0.buffer.detached === undefined && cachedDataViewMemory0.buffer !== wasm.memory.buffer)) {
        cachedDataViewMemory0 = new DataView(wasm.memory.buffer);
    }
    return cachedDataViewMemory0;
}
function getStringFromWasm0(ptr, len) {
    return decodeText(ptr >>> 0, len);
}
let cachedUint8ArrayMemory0 = null;
function getUint8ArrayMemory0() {
    if (cachedUint8ArrayMemory0 === null || cachedUint8ArrayMemory0.byteLength === 0) {
        cachedUint8ArrayMemory0 = new Uint8Array(wasm.memory.buffer);
    }
    return cachedUint8ArrayMemory0;
}
function handleError(f, args) {
    try {
        return f.apply(this, args);
    } catch (e) {
        const idx = addToExternrefTable0(e);
        wasm.__wbindgen_exn_store(idx);
    }
}
function isLikeNone(x) {
    return x === undefined || x === null;
}
function passArray8ToWasm0(arg, malloc) {
    const ptr = malloc(arg.length * 1, 1) >>> 0;
    getUint8ArrayMemory0().set(arg, ptr / 1);
    WASM_VECTOR_LEN = arg.length;
    return ptr;
}
function passStringToWasm0(arg, malloc, realloc) {
    if (realloc === undefined) {
        const buf = cachedTextEncoder.encode(arg);
        const ptr = malloc(buf.length, 1) >>> 0;
        getUint8ArrayMemory0().subarray(ptr, ptr + buf.length).set(buf);
        WASM_VECTOR_LEN = buf.length;
        return ptr;
    }
    let len = arg.length;
    let ptr = malloc(len, 1) >>> 0;
    const mem = getUint8ArrayMemory0();
    let offset = 0;
    for (; offset < len; offset++) {
        const code = arg.charCodeAt(offset);
        if (code > 0x7F) break;
        mem[ptr + offset] = code;
    }
    if (offset !== len) {
        if (offset !== 0) {
            arg = arg.slice(offset);
        }
        ptr = realloc(ptr, len, len = offset + arg.length * 3, 1) >>> 0;
        const view = getUint8ArrayMemory0().subarray(ptr + offset, ptr + len);
        const ret = cachedTextEncoder.encodeInto(arg, view);
        offset += ret.written;
        ptr = realloc(ptr, len, offset, 1) >>> 0;
    }
    WASM_VECTOR_LEN = offset;
    return ptr;
}
function takeFromExternrefTable0(idx) {
    const value = wasm.__wbindgen_externrefs.get(idx);
    wasm.__externref_table_dealloc(idx);
    return value;
}
let cachedTextDecoder = new TextDecoder('utf-8', { ignoreBOM: true, fatal: true });
cachedTextDecoder.decode();
function decodeText(ptr, len) {
    return cachedTextDecoder.decode(getUint8ArrayMemory0().subarray(ptr, ptr + len));
}
const cachedTextEncoder = new TextEncoder();
if (!('encodeInto' in cachedTextEncoder)) {
    cachedTextEncoder.encodeInto = function (arg, view) {
        const buf = cachedTextEncoder.encode(arg);
        view.set(buf);
        return {
            read: arg.length,
            written: buf.length
        };
    };
}
let WASM_VECTOR_LEN = 0;

/* un modèle : ses morceaux sont déjà vérifiés et gardés dans le cache par js/trad.js */
const live = new Map();
async function model(cache, base) {
  if (live.has(base)) { const t = live.get(base); live.delete(base); live.set(base, t); return t; }
  while (live.size > 1) { const [k, t] = live.entries().next().value; live.delete(k); t.free(); }
  const c = await caches.open(cache), get = async (u) => { const r = await c.match(base + u); if (!r) throw new Error("absent " + u); return r; };
  const m = await (await get("manifest.json")).json(), file = async (k) => { const f = m.files[k]; if (!f) return null; const o = new Uint8Array(f.size); let i = 0; for (const p of f.parts) { o.set(new Uint8Array(await (await get(p.path)).arrayBuffer()), i); i += p.size; } return o; };
  const v = await file("vocab") || await file("srcvocab"), w = m.files.vocab ? v : await file("trgvocab"); const t = new Translator(await file("model"), v, w, await file("lex")); live.set(base, t); return t;
}
/* une adresse e-mail ou un lien ne se traduit pas : s'il y en a autant après qu'avant, on remet les vrais */
const LIEN = /[^\s<>()«»"“”]+@[^\s<>()«»"“”]+\.[a-z]{2,}|(?:https?:\/\/|www\.)[^\s<>«»"“”]+/gi, liens = (a, b) => { const x = a.match(LIEN), y = b.match(LIEN); let i = 0; return x && y && x.length === y.length ? b.replace(LIEN, () => x[i++]) : b; };
/* le moteur écrit en code les signes que le modèle ne connaît pas (« <0xC2><0xB0> » pour « ° », « <0xE2><0x82><0xAC> » pour « € ») : on les remet en clair, entre deux modèles et à la fin.
   Les fractions deviennent « 1/2 » avant de partir : le moteur les couperait en morceaux */
const FR = { "¼": "1/4", "½": "1/2", "¾": "3/4", "⅓": "1/3", "⅔": "2/3", "⅛": "1/8", "\u2044": "/" }, avant = (t) => t.replace(/(\d)?([¼½¾⅓⅔⅛\u2044])/g, (_, n, f) => (n ? n + (f === "\u2044" ? "" : " ") : "") + FR[f]);
const clair = (t) => t.replace(/(?:<0x[0-9a-f]{2}>)+/gi, (s) => new TextDecoder().decode(Uint8Array.from(s.match(/[0-9a-f]{2}(?=>)/gi), (h) => parseInt(h, 16))).replace(/\ufffd/g, ""));
let queue = Promise.resolve();
self.onmessage = (e) => { const d = e.data; queue = queue.then(async () => {
  try {
    if (d.wasm) { const i = await WebAssembly.instantiate(d.wasm, __wbg_get_imports()); wasm = i.instance.exports; wasm.__wbindgen_start(); self.postMessage({ id: d.id, ok: 1 }); return; }
    if (d.rest) { live.forEach((t) => t.free()); live.clear(); return; }
    let t = avant(d.text); for (const b of d.route) t = clair((await model(d.cache, b)).translate_long(t)); self.postMessage({ id: d.id, text: liens(d.text, t) });
  } catch (x) { self.postMessage({ id: d.id, err: String(x && x.message || x) }); }
}); };
