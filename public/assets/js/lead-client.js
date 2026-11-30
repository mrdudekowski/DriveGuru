(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DGLeadClient = factory();
})(typeof window !== 'undefined' ? window : this, function () {
  'use strict';
  function failure(code) { var e = new Error(code); e.code = code; return e; }
  function create(options) {
    options = options || {};
    var env = options.env || window;
    var storage;
    try { storage = options.storage || env.sessionStorage; } catch (e) { storage = null; }
    var key = 'dg.lead.v1', memory = null, pending = null;
    var now = options.now || Date.now;
    var crypto = options.crypto || env.crypto;
    var timeout = options.timeoutMs || 25000;
    function read() {
      var r = memory;
      if (!r && storage) { try { r = JSON.parse(storage.getItem(key)); } catch (e) {} }
      if (!r || typeof r.id !== 'string' || !/^[a-f0-9-]{36}$/.test(r.id) ||
          typeof r.hash !== 'string' || !/^[a-f0-9]{64}$/.test(r.hash) ||
          !Number.isFinite(r.created) || now() - r.created > 86400000 || now() < r.created) return null;
      return r;
    }
    function write(r) {
      memory = r;
      if (storage) { try { storage.setItem(key, JSON.stringify(r)); } catch (e) {} }
    }
    async function identity(payload) {
      if (!crypto || !crypto.subtle || !crypto.getRandomValues) throw failure('browser_unsupported');
      var data = {};
      Object.keys(payload).sort().forEach(function (k) { if (k !== 'channel' && k !== 'request_id') data[k] = payload[k]; });
      var bytes = new (options.TextEncoder || env.TextEncoder)().encode(JSON.stringify(data));
      var digest = await crypto.subtle.digest('SHA-256', bytes);
      var hash = Array.from(new Uint8Array(digest)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
      var r = read();
      if (!r || r.hash !== hash || (r.accepted && now() - (r.acceptedAt || r.created) >= 3600000)) {
        var b = new Uint8Array(16); crypto.getRandomValues(b);
        b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
        var h = Array.from(b).map(function (v) { return v.toString(16).padStart(2, '0'); }).join('');
        r = {id:h.slice(0,8)+'-'+h.slice(8,12)+'-'+h.slice(12,16)+'-'+h.slice(16,20)+'-'+h.slice(20),
          hash:hash, created:now(), accepted:false, goalReported:false};
        write(r); // Only a random ID, digest and flags; never store the name or phone.
      }
      return r;
    }
    async function perform(payload) {
      var r = await identity(payload);
      if (r.accepted) return {accepted:true, request_id:r.id, shouldTrack:!r.goalReported};
      var controller = new (options.AbortController || env.AbortController)();
      var timer;
      try {
        var deadline = new Promise(function (_, reject) {
          timer = env.setTimeout(function () { controller.abort(); reject(failure('timeout')); }, timeout);
        });
        var request = env.fetch('send.php', {method:'POST', credentials:'same-origin',
          headers:{'Content-Type':'application/json'}, body:JSON.stringify(Object.assign({}, payload, {request_id:r.id})),
          keepalive:true, signal:controller.signal}).then(async function (response) {
            var result;
            try { result = await response.json(); } catch (e) { throw failure('invalid_response'); }
            if (response.status === 429 && result && result.error === 'phone_recently_submitted') {
              throw failure('phone_recently_submitted');
            }
            if (!response.ok || !result || result.ok !== true || result.accepted !== true || result.request_id !== r.id) {
              throw failure(result && result.error === 'validation_failed' ? 'validation_failed' : 'not_confirmed');
            }
            return result;
          });
        await Promise.race([request, deadline]);
        r.accepted = true; r.acceptedAt = now(); write(r);
        return {accepted:true, request_id:r.id, shouldTrack:!r.goalReported};
      } catch (e) {
        // Keep the same ID: a lost response does not mean the server lost the inquiry.
        throw e && e.code ? e : failure('network_error');
      } finally { env.clearTimeout(timer); }
    }
    return {
      submit: function (payload) {
        if (pending) return pending.then(function (r) { return Object.assign({}, r, {shouldTrack:false}); });
        pending = perform(payload).finally(function () { pending = null; });
        return pending;
      },
      markGoal: function (id) {
        var r = read();
        if (r && r.id === id) { r.goalReported = true; write(r); }
      }
    };
  }
  return {create:create};
});
