/* Ticket screenshots stay on this phone, encrypted. They are never copied into the shared plan. */
window.DDTickets = (function () {
  const DB = "dd-tickets", STORE = "shots", KEYS = "keys", CAP = 350 * 1024;

  function open() {
    return new Promise((ok, fail) => {
      if (!window.indexedDB) { fail(new Error("This phone cannot store pictures.")); return; }
      const req = indexedDB.open(DB, 2);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: "id" });
        if (!db.objectStoreNames.contains(KEYS)) db.createObjectStore(KEYS);
      };
      req.onsuccess = () => ok(req.result);
      req.onerror = () => fail(req.error || new Error("The ticket store did not open."));
    });
  }

  function done(tx) {
    return new Promise((ok, fail) => { tx.oncomplete = () => ok(); tx.onerror = () => fail(tx.error); tx.onabort = () => fail(tx.error || new Error("aborted")); });
  }

  function reqResult(req) {
    return new Promise((ok, fail) => { req.onsuccess = () => ok(req.result); req.onerror = () => fail(req.error); });
  }

  async function getKey(db) {
    const read = db.transaction(KEYS, "readonly");
    const existing = await reqResult(read.objectStore(KEYS).get("device"));
    await done(read);
    if (existing) return existing;
    if (!crypto.subtle) throw new Error("This phone cannot lock the ticket pictures.");
    const key = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
    const write = db.transaction(KEYS, "readwrite");
    write.objectStore(KEYS).put(key, "device");
    await done(write);
    return key;
  }

  function shrink(file) {
    const raw = () => (file.size && file.size <= CAP) ? Promise.resolve(file) : Promise.reject(new Error("That picture is still too big after shrinking."));
    if (typeof createImageBitmap !== "function") return raw();
    return createImageBitmap(file).then(bmp => new Promise((ok, fail) => {
      const maxEdge = 900;
      const scale = Math.min(1, maxEdge / Math.max(bmp.width, bmp.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bmp.width * scale));
      canvas.height = Math.max(1, Math.round(bmp.height * scale));
      canvas.getContext("2d").drawImage(bmp, 0, 0, canvas.width, canvas.height);
      const tryQ = q => new Promise(res => canvas.toBlob(res, "image/jpeg", q));
      (async () => {
        let q = 0.72, blob = await tryQ(q);
        while (blob && blob.size > CAP && q > 0.4) { q = Math.round((q - 0.08) * 100) / 100; blob = await tryQ(q); }
        if (!blob || blob.size > CAP) fail(new Error("That picture is still too big after shrinking."));
        else ok(blob);
      })();
    })).catch(() => raw());
  }

  async function put(id, name, file) {
    const blob = await shrink(file);
    const db = await open();
    try {
      const key = await getKey(db);
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const cipher = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, await blob.arrayBuffer());
      const tx = db.transaction(STORE, "readwrite");
      tx.objectStore(STORE).put({ id, name, iv: Array.from(iv), data: cipher, at: Date.now() });
      await done(tx);
    } finally { db.close(); }
  }

  async function unlock(row, key) {
    if (!row) return null;
    if (row.data && key) {
      const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: new Uint8Array(row.iv) }, key, row.data);
      return { id: row.id, name: row.name, at: row.at, blob: new Blob([plain], { type: "image/jpeg" }) };
    }
    if (row.blob) return { id: row.id, name: row.name, at: row.at, blob: row.blob };
    return null;
  }

  async function all() {
    const db = await open();
    try {
      const key = await getKey(db);
      const tx = db.transaction(STORE, "readonly");
      const rows = await reqResult(tx.objectStore(STORE).getAll());
      await done(tx);
      const out = [];
      for (const row of rows || []) {
        const shot = await unlock(row, key);
        if (shot) out.push(shot);
      }
      return out;
    } finally { db.close(); }
  }

  async function remove(id) {
    const db = await open();
    try {
      const tx = db.transaction(STORE, "readwrite");
      tx.objectStore(STORE).delete(id);
      await done(tx);
    } finally { db.close(); }
  }

  return { put, all, remove, CAP };
})();
