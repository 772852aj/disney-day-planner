/* Ticket screenshots stay in IndexedDB on this phone. They are never copied into the shared plan. */
window.DDTickets = (function () {
  const DB = "dd-tickets", STORE = "shots";

  function open() {
    return new Promise((ok, fail) => {
      if (!window.indexedDB) { fail(new Error("This phone cannot store pictures.")); return; }
      const req = indexedDB.open(DB, 1);
      req.onupgradeneeded = () => { const db = req.result; if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: "id" }); };
      req.onsuccess = () => ok(req.result);
      req.onerror = () => fail(req.error || new Error("The ticket store did not open."));
    });
  }

  function done(tx) {
    return new Promise((ok, fail) => { tx.oncomplete = () => ok(); tx.onerror = () => fail(tx.error); tx.onabort = () => fail(tx.error || new Error("aborted")); });
  }

  async function put(id, name, blob) {
    const db = await open();
    try {
      const tx = db.transaction(STORE, "readwrite");
      tx.objectStore(STORE).put({ id, name, blob, at: Date.now() });
      await done(tx);
    } finally { db.close(); }
  }

  async function all() {
    const db = await open();
    try {
      const tx = db.transaction(STORE, "readonly");
      const req = tx.objectStore(STORE).getAll();
      const rows = await new Promise((ok, fail) => { req.onsuccess = () => ok(req.result || []); req.onerror = () => fail(req.error); });
      await done(tx);
      return rows;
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

  return { put, all, remove };
})();
