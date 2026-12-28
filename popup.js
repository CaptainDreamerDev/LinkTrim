function cleanURL(input) {
  const parsed = new URL(input.trim());
  if (!['http:', 'https:'].includes(parsed.protocol) || parsed.username || parsed.password)
    throw Error('Use an HTTP(S) link without credentials.');
  const raw = parsed.search.slice(1).split('&');
  const kept = raw.filter(pair => {
    const key = new URLSearchParams(pair).keys().next().value || '';
    return !/^(utm_.*|fbclid|gclid|msclkid)$/i.test(key);
  });
  parsed.search = kept.join('&');
  return parsed.href;
}

if (typeof document !== 'undefined') {
  const $ = selector => document.querySelector(selector);
  const result = $('#result'), statusLine = $('p');
  $('#source').oninput = () => { result.value = statusLine.textContent = ''; };
  $('#clean').onclick = () => {
    try {
      result.value = cleanURL($('#source').value);
      statusLine.textContent = 'Review before sharing. Signed links may break.';
    } catch {
      result.value = '';
      statusLine.textContent = 'Enter a valid HTTP(S) URL without credentials.';
    }
  };
  $('#copy').onclick = async () => {
    if (!result.value) return;
    try {
      await navigator.clipboard.writeText(result.value);
      statusLine.textContent = 'Copied';
    } catch {
      result.select();
      statusLine.textContent = 'Press Ctrl+C to copy.';
    }
  };
} else module.exports = cleanURL;
