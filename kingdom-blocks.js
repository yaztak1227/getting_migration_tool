(() => {
  "use strict";

  // Historical blocks have their own storage; saving them never prunes the live cache.
  class KingdomBlockStore {
    constructor() {
      this.connection = null;
    }

    open() {
      if (this.connection) return this.connection;
      const pending = new Promise((resolve, reject) => {
        let rejected = false;
        const request = window.indexedDB.open("lm_migration_kingdom_blocks_v1", 1);
        request.onupgradeneeded = () => {
          const db = request.result;
          db.createObjectStore("blocks", { keyPath: "id" });
          db.createObjectStore("snapshots", { keyPath: "id" });
        };
        request.onerror = () => reject(request.error);
        request.onblocked = () => { rejected = true; reject(new Error("blocked")); };
        request.onsuccess = () => {
          if (rejected) { request.result.close(); return; }
          request.result.onversionchange = () => { request.result.close(); this.connection = null; };
          resolve(request.result);
        };
      });
      this.connection = pending;
      pending.catch(() => { if (this.connection === pending) this.connection = null; });
      return pending;
    }

    async transaction(stores, mode, run) {
      const db = await this.open();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction(stores, mode);
        const result = {};
        transaction.oncomplete = () => resolve(result);
        transaction.onabort = () => reject(transaction.error || new Error("aborted"));
        transaction.onerror = () => {}; // The abort event reports the failed transaction.
        try { run(transaction, result); } catch (error) { transaction.abort(); reject(error); }
      });
    }

    async list() {
      const result = await this.transaction(["blocks"], "readonly", (tx, result) => {
        tx.objectStore("blocks").getAll().onsuccess = (event) => { result.blocks = event.target.result; };
      });
      return result.blocks.sort((a, b) => b.createdAt.localeCompare(a.createdAt) || a.name.localeCompare(b.name));
    }

    async save(metadata, cache) {
      const record = { ...metadata, id: window.crypto.randomUUID(), createdAt: new Date().toISOString(), version: 1 };
      await this.transaction(["blocks", "snapshots"], "readwrite", (tx) => {
        tx.objectStore("blocks").add(record);
        tx.objectStore("snapshots").add({ id: record.id, cache });
      });
      return record;
    }

    async get(id) {
      const result = await this.transaction(["blocks", "snapshots"], "readonly", (tx, result) => {
        tx.objectStore("blocks").get(id).onsuccess = (event) => { result.metadata = event.target.result; };
        tx.objectStore("snapshots").get(id).onsuccess = (event) => { result.snapshot = event.target.result; };
      });
      return result.metadata && result.snapshot ? { ...result.metadata, cache: result.snapshot.cache } : null;
    }

    async remove(id) {
      await this.transaction(["blocks", "snapshots"], "readwrite", (tx) => {
        tx.objectStore("blocks").delete(id);
        tx.objectStore("snapshots").delete(id);
      });
    }
  }

  window.KingdomBlockStore = KingdomBlockStore;

  // Large live batches have a separate lifetime from user-saved blocks.
  // Publish the localStorage pointer only after the IDB transaction completes.
  class LiveSnapshotStore {
    static transaction(mode, run) {
      return new Promise((resolve, reject) => {
        const request = window.indexedDB.open("lm_migration_live_v1", 1);
        request.onupgradeneeded = () => request.result.createObjectStore("snapshots");
        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
          const db = request.result;
          try {
            const tx = db.transaction("snapshots", mode);
            const operation = run(tx.objectStore("snapshots"));
            tx.oncomplete = () => resolve(operation.result);
            tx.onabort = () => reject(tx.error || new Error("aborted"));
          } catch (error) {
            reject(error);
          } finally {
            db.close();
          }
        };
      });
    }
    static read(id) { return this.transaction("readonly", (store) => store.get(id)); }
    static save(id, raw) { return this.transaction("readwrite", (store) => store.add(raw, id)); }
    static remove(id) { return this.transaction("readwrite", (store) => store.delete(id)); }
  }

  window.LiveSnapshotStore = LiveSnapshotStore;
})();
