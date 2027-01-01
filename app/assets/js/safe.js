/* حماية من XSS: ينضف أي نص جاي من السيرفر قبل ما الصفحة تعرضه.
   لازم يتحمّل قبل أي سكريبت تاني. البيانات في قاعدة البيانات مبتتغيرش. */
(function () {
  var MAP = { '<': '\uFF1C', '>': '\uFF1E', '"': '\u201D', '`': '\u2018' };

  function clean(value, key) {
    if (typeof value === 'string') {
      // نمنع روابط javascript: و data: في أي حقل رابط
      if (/url|href|link/i.test(key || '') &&
          /^(javascript|data|vbscript):/i.test(value.replace(/[\u0000-\u0020]/g, ''))) return '';
      return value.replace(/[<>"`]/g, function (c) { return MAP[c]; });
    }
    if (Array.isArray(value)) return value.map(function (v) { return clean(v, key); });
    if (value && typeof value === 'object') {
      var out = {};
      Object.keys(value).forEach(function (k) { out[clean(k)] = clean(value[k], k); });
      return out;
    }
    return value;
  }

  // كل response.json() في الصفحة بيعدي من هنا
  var originalJson = Response.prototype.json;
  Response.prototype.json = function () {
    return originalJson.call(this).then(function (data) { return clean(data); });
  };
})();
