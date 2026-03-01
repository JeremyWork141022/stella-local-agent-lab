const statusEl = document.getElementById('status');
const entriesEl = document.getElementById('entries');
const textEl = document.getElementById('text');
const submitBtn = document.getElementById('submitBtn');

async function loadEntries() {
  const res = await fetch('/api/entries');
  const data = await res.json();
  entriesEl.innerHTML = '';
  for (const entry of data.entries) {
    const li = document.createElement('li');
    const text = document.createElement('div');
    text.textContent = entry.text;
    const meta = document.createElement('div');
    meta.className = 'meta';
    meta.textContent = `${new Date(entry.createdAt).toLocaleString()} • ${entry.sourceIp || 'unknown source'}`;
    li.appendChild(text);
    li.appendChild(meta);
    entriesEl.appendChild(li);
  }
}

submitBtn.addEventListener('click', async () => {
  const text = textEl.value.trim();
  if (!text) {
    statusEl.textContent = 'Please enter text first.';
    return;
  }

  statusEl.textContent = 'Submitting...';
  const res = await fetch('/api/entries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text })
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    statusEl.textContent = `Failed: ${err.error || 'Unknown error'}`;
    return;
  }

  textEl.value = '';
  statusEl.textContent = 'Submitted.';
  await loadEntries();
});

loadEntries();
setInterval(loadEntries, 5000);
