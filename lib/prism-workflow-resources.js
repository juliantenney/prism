/**
 * Sprint 73 — workflow-scoped Workflow Resources (minimal generated-image slice).
 * Canonical owner boundary: neutral resource records + binary payload storage.
 * Browser: IndexedDB. Node/tests: injectable in-memory backend via setStorageBackend.
 */
(function (root, factory) {
  var api = factory(root);
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.PRISM_WORKFLOW_RESOURCES = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function (root) {
  "use strict";

  var DB_NAME = "prismWorkflowResourcesDB";
  var DB_VERSION = 1;
  var META_STORE = "resource_meta";
  var PAYLOAD_STORE = "resource_payload";
  var LIFECYCLE_ACTIVE = "active";
  var LIFECYCLE_SUPERSEDED = "superseded";
  var RESOURCE_TYPE_BINARY = "binary";
  var RESOURCE_TYPE_TEXT = "text";

  var _storageBackend = null;

  function asTrimmedString(value) {
    return String(value == null ? "" : value).trim();
  }

  function generateResourceId() {
    if (typeof crypto !== "undefined" && crypto.randomUUID) {
      return "wr-" + crypto.randomUUID();
    }
    return "wr-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
  }

  function nowIso() {
    return new Date().toISOString();
  }

  function createMemoryStorageBackend() {
    var meta = Object.create(null);
    var payloads = Object.create(null);
    return {
      kind: "memory",
      putMeta: function (record) {
        meta[record.resource_id] = JSON.parse(JSON.stringify(record));
        return Promise.resolve({ ok: true });
      },
      getMeta: function (resourceId) {
        var id = asTrimmedString(resourceId);
        return Promise.resolve(meta[id] ? JSON.parse(JSON.stringify(meta[id])) : null);
      },
      putPayload: function (resourceId, blob) {
        payloads[asTrimmedString(resourceId)] = blob;
        return Promise.resolve({ ok: true });
      },
      getPayload: function (resourceId) {
        var id = asTrimmedString(resourceId);
        return Promise.resolve(payloads[id] || null);
      },
      deletePayload: function (resourceId) {
        delete payloads[asTrimmedString(resourceId)];
        return Promise.resolve({ ok: true });
      },
      deleteMeta: function (resourceId) {
        delete meta[asTrimmedString(resourceId)];
        return Promise.resolve({ ok: true });
      },
      listMetaByWorkflow: function (workflowId) {
        var wid = asTrimmedString(workflowId);
        return Promise.resolve(
          Object.keys(meta)
            .map(function (k) {
              return meta[k];
            })
            .filter(function (row) {
              return row && row.workflow_id === wid;
            })
            .map(function (row) {
              return JSON.parse(JSON.stringify(row));
            })
        );
      },
      clear: function () {
        meta = Object.create(null);
        payloads = Object.create(null);
        return Promise.resolve({ ok: true });
      }
    };
  }

  function openIndexedDbBackend() {
    if (typeof indexedDB === "undefined") {
      return Promise.reject(new Error("indexeddb_unavailable"));
    }
    return new Promise(function (resolve, reject) {
      var request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = function (event) {
        var db = event.target.result;
        if (!db.objectStoreNames.contains(META_STORE)) {
          var metaStore = db.createObjectStore(META_STORE, { keyPath: "resource_id" });
          metaStore.createIndex("workflow_id", "workflow_id", { unique: false });
        }
        if (!db.objectStoreNames.contains(PAYLOAD_STORE)) {
          db.createObjectStore(PAYLOAD_STORE, { keyPath: "resource_id" });
        }
      };
      request.onsuccess = function () {
        resolve(request.result);
      };
      request.onerror = function () {
        reject(request.error || new Error("indexeddb_open_failed"));
      };
    }).then(function (db) {
      function idbRequestPromise(mode, storeName, run) {
        return new Promise(function (resolve, reject) {
          try {
            var tx = db.transaction([storeName], mode);
            var store = tx.objectStore(storeName);
            var settled = false;
            function fail(err) {
              if (settled) return;
              settled = true;
              reject(err || new Error("idb_request_failed"));
            }
            function succeed(value) {
              if (settled) return;
              settled = true;
              resolve(value);
            }
            tx.oncomplete = function () {
              // Value may already have been resolved from request.onsuccess.
              if (!settled) succeed(undefined);
            };
            tx.onerror = function () {
              fail(tx.error || new Error("idb_tx_failed"));
            };
            tx.onabort = function () {
              fail(tx.error || new Error("idb_tx_aborted"));
            };
            var req = run(store);
            if (req) {
              req.onsuccess = function () {
                // Defer final success to tx.oncomplete so the write is durable.
                if (mode === "readonly") {
                  succeed(req.result);
                }
              };
              req.onerror = function () {
                fail(req.error || new Error("idb_req_failed"));
              };
            }
          } catch (err) {
            reject(err);
          }
        });
      }
      function putMeta(record) {
        return idbRequestPromise("readwrite", META_STORE, function (store) {
          return store.put(record);
        }).then(function () {
          return { ok: true };
        });
      }
      function getMeta(resourceId) {
        return idbRequestPromise("readonly", META_STORE, function (store) {
          return store.get(asTrimmedString(resourceId));
        }).then(function (result) {
          return result || null;
        });
      }
      function putPayload(resourceId, blob) {
        return idbRequestPromise("readwrite", PAYLOAD_STORE, function (store) {
          return store.put({ resource_id: asTrimmedString(resourceId), blob: blob });
        }).then(function () {
          return { ok: true };
        });
      }
      function getPayload(resourceId) {
        return idbRequestPromise("readonly", PAYLOAD_STORE, function (store) {
          return store.get(asTrimmedString(resourceId));
        }).then(function (row) {
          return row && row.blob ? row.blob : null;
        });
      }
      function deletePayload(resourceId) {
        return idbRequestPromise("readwrite", PAYLOAD_STORE, function (store) {
          return store.delete(asTrimmedString(resourceId));
        }).then(function () {
          return { ok: true };
        });
      }
      function deleteMeta(resourceId) {
        return idbRequestPromise("readwrite", META_STORE, function (store) {
          return store.delete(asTrimmedString(resourceId));
        }).then(function () {
          return { ok: true };
        });
      }
      function listMetaByWorkflow(workflowId) {
        return new Promise(function (resolve, reject) {
          try {
            var wid = asTrimmedString(workflowId);
            var tx = db.transaction([META_STORE], "readonly");
            var index = tx.objectStore(META_STORE).index("workflow_id");
            var req = index.getAll(wid);
            req.onsuccess = function () {
              resolve(Array.isArray(req.result) ? req.result : []);
            };
            req.onerror = function () {
              reject(req.error || new Error("meta_list_failed"));
            };
            tx.onerror = function () {
              reject(tx.error || new Error("meta_list_tx_failed"));
            };
          } catch (err) {
            reject(err);
          }
        });
      }
      function close() {
        try {
          if (db && typeof db.close === "function") db.close();
        } catch (_e) {}
      }
      return {
        kind: "indexeddb",
        putMeta: putMeta,
        getMeta: getMeta,
        putPayload: putPayload,
        getPayload: getPayload,
        deletePayload: deletePayload,
        deleteMeta: deleteMeta,
        listMetaByWorkflow: listMetaByWorkflow,
        close: close,
        clear: function () {
          return Promise.reject(new Error("indexeddb_clear_not_supported"));
        }
      };
    });
  }

  var _backendPromise = null;

  function isClosedConnectionError(err) {
    var name = String((err && err.name) || "");
    var msg = String((err && err.message) || err || "").toLowerCase();
    var blob = (name + " " + msg).toLowerCase();
    return (
      name === "InvalidStateError" ||
      /connection is closing|database connection is closing|backend.*closed|closing|invalidstate|connection was closed/.test(
        blob
      )
    );
  }

  function isLikelyQuotaOrDiskFullError(err) {
    var name = String((err && err.name) || "");
    var msg = String((err && err.message) || err || "");
    var blob = (name + " " + msg).toLowerCase();
    return /quota|exceed|storage.?full|file_error_no_space|no space|disk.*full|ns_error_dom_quota|sqlite_full|databaselong|out of memory/.test(
      blob
    );
  }

  function invalidateIndexedDbBackendCache() {
    if (_storageBackend && _storageBackend.kind === "indexeddb" && typeof _storageBackend.close === "function") {
      try {
        _storageBackend.close();
      } catch (_e) {}
    }
    _storageBackend = null;
    _backendPromise = null;
  }

  function setStorageBackend(backend) {
    _storageBackend = backend || null;
    _backendPromise = backend ? Promise.resolve(backend) : null;
  }

  function getStorageBackend() {
    if (_storageBackend) {
      return Promise.resolve(_storageBackend);
    }
    if (_backendPromise) {
      return _backendPromise;
    }
    if (typeof indexedDB !== "undefined") {
      _backendPromise = openIndexedDbBackend()
        .then(function (backend) {
          return backend;
        })
        .catch(function (err) {
          // Allow a later call to retry opening after a transient open failure.
          _backendPromise = null;
          throw err;
        });
      return _backendPromise;
    }
    _storageBackend = createMemoryStorageBackend();
    return Promise.resolve(_storageBackend);
  }

  /**
   * Run an IndexedDB-backed operation; on closed-connection errors, reopen once and retry.
   */
  function runWithStorageBackend(operation, alreadyRetried) {
    return getStorageBackend().then(function (backend) {
      return Promise.resolve()
        .then(function () {
          return operation(backend);
        })
        .catch(function (err) {
          if (
            !alreadyRetried &&
            backend &&
            backend.kind === "indexeddb" &&
            isClosedConnectionError(err)
          ) {
            invalidateIndexedDbBackendCache();
            return runWithStorageBackend(operation, true);
          }
          throw err;
        });
    });
  }

  function resetStorageBackendForTests() {
    _storageBackend = createMemoryStorageBackend();
    _backendPromise = Promise.resolve(_storageBackend);
    return _storageBackend;
  }

  function findBriefByAffordanceId(compilerResult, affordanceId) {
    var target = asTrimmedString(affordanceId);
    var briefs =
      compilerResult && Array.isArray(compilerResult.briefs) ? compilerResult.briefs : [];
    for (var i = 0; i < briefs.length; i++) {
      if (asTrimmedString(briefs[i].affordance_id) === target) {
        return briefs[i];
      }
    }
    return null;
  }

  function buildWorkflowResourceRefs(records) {
    return (records || [])
      .filter(function (row) {
        return row && row.lifecycle_state === LIFECYCLE_ACTIVE;
      })
      .map(function (row) {
        return {
          resource_id: row.resource_id,
          affordance_id: asTrimmedString(row.affordance_id),
          brief_id: asTrimmedString(row.brief_id),
          lifecycle_state: row.lifecycle_state,
          mime_type: asTrimmedString(row.mime_type),
          resource_type: asTrimmedString(row.resource_type),
          slot_key: asTrimmedString(row.slot_key),
          workflow_id: asTrimmedString(row.workflow_id)
        };
      });
  }

  /**
   * Durable graphics-attachment evidence for a workflow — same owner store Authoring
   * uses when rehydrating "✓ Image attached" into assetsByBriefId.
   */
  function listActiveGeneratedImageResourceRefs(workflowId) {
    return listActiveResources(workflowId).then(function (records) {
      var imageRows = (records || []).filter(function (row) {
        if (!row || row.lifecycle_state !== LIFECYCLE_ACTIVE) return false;
        if (row.resource_type !== RESOURCE_TYPE_BINARY) return false;
        if (!/^image\//i.test(String(row.mime_type || ""))) return false;
        return !!(asTrimmedString(row.affordance_id) || asTrimmedString(row.brief_id));
      });
      return buildWorkflowResourceRefs(imageRows);
    });
  }

  function blobToDataUrl(blob, mimeType) {
    if (!blob) return Promise.reject(new Error("missing_blob"));
    if (typeof FileReader !== "undefined") {
      return new Promise(function (resolve, reject) {
        var reader = new FileReader();
        reader.onload = function () {
          resolve(String(reader.result || ""));
        };
        reader.onerror = function () {
          reject(reader.error || new Error("blob_read_failed"));
        };
        reader.readAsDataURL(blob);
      });
    }
    var mime = asTrimmedString(mimeType || "application/octet-stream");
    return Promise.resolve().then(function () {
      if (typeof Buffer !== "undefined" && blob instanceof Buffer) {
        return "data:" + mime + ";base64," + blob.toString("base64");
      }
      if (typeof blob.arrayBuffer === "function") {
        return blob.arrayBuffer().then(function (ab) {
          return "data:" + mime + ";base64," + Buffer.from(ab).toString("base64");
        });
      }
      return Promise.reject(new Error("filereader_unavailable"));
    });
  }

  function putBinaryResource(input) {
    var opts = input && typeof input === "object" ? input : {};
    var workflowId = asTrimmedString(opts.workflow_id || opts.workflowId);
    var affordanceId = asTrimmedString(opts.affordance_id || opts.affordanceId);
    var briefId = asTrimmedString(opts.brief_id || opts.briefId);
    var mimeType = asTrimmedString(opts.mime_type || opts.mimeType).toLowerCase();
    var payloadBlob = opts.payload_blob || opts.payloadBlob || opts.blob || null;
    var byteSize = Number(opts.byte_size != null ? opts.byte_size : opts.byteSize);

    if (!workflowId || !affordanceId || !mimeType || !payloadBlob) {
      return Promise.resolve({
        ok: false,
        code: "invalid_put_input",
        message: "Missing workflow, affordance, mime type, or payload."
      });
    }

    return getStorageBackend()
      .then(function (backend) {
        return backend.listMetaByWorkflow(workflowId).then(function (rows) {
          var existing = null;
          for (var i = 0; i < rows.length; i++) {
            var row = rows[i];
            if (
              row &&
              row.lifecycle_state === LIFECYCLE_ACTIVE &&
              asTrimmedString(row.affordance_id) === affordanceId
            ) {
              existing = row;
              break;
            }
          }
          var resourceId = existing ? existing.resource_id : generateResourceId();
          var timestamp = nowIso();
          return backend
            .putPayload(resourceId, payloadBlob)
            .then(function () {
              var record = {
                resource_id: resourceId,
                resource_type: RESOURCE_TYPE_BINARY,
                mime_type: mimeType,
                workflow_id: workflowId,
                affordance_id: affordanceId,
                brief_id: briefId || (existing && existing.brief_id) || "",
                lifecycle_state: LIFECYCLE_ACTIVE,
                byte_size: Number.isFinite(byteSize) && byteSize > 0 ? Math.floor(byteSize) : 0,
                created_at: existing && existing.created_at ? existing.created_at : timestamp,
                updated_at: timestamp
              };
              return backend.putMeta(record).then(function () {
                return {
                  ok: true,
                  resource_id: resourceId,
                  record: record,
                  refs: buildWorkflowResourceRefs(
                    rows
                      .filter(function (r) {
                        return r.resource_id !== resourceId;
                      })
                      .concat([record])
                  )
                };
              });
            })
            .catch(function (err) {
              return backend.deletePayload(resourceId).then(function () {
                return {
                  ok: false,
                  code: "payload_persist_failed",
                  message: (err && err.message) || "Payload persistence failed."
                };
              });
            });
        });
      })
      .catch(function (err) {
        return {
          ok: false,
          code: "storage_unavailable",
          message: (err && err.message) || "Workflow resource storage unavailable."
        };
      });
  }

  function putBinaryFileResource(input) {
    var opts = input && typeof input === "object" ? input : {};
    var workflowId = asTrimmedString(opts.workflow_id || opts.workflowId);
    var mimeType = asTrimmedString(opts.mime_type || opts.mimeType).toLowerCase();
    var payloadBlob = opts.payload_blob || opts.payloadBlob || opts.blob || null;
    var filename = asTrimmedString(opts.filename || opts.original_filename || opts.originalFilename);
    var byteSize = Number(opts.byte_size != null ? opts.byte_size : opts.byteSize);

    if (!workflowId || !mimeType || !payloadBlob) {
      return Promise.resolve({
        ok: false,
        code: "invalid_put_input",
        message: "Missing workflow, mime type, or payload."
      });
    }

    return getStorageBackend()
      .then(function (backend) {
        var resourceId = generateResourceId();
        var timestamp = nowIso();
        return backend
          .putPayload(resourceId, payloadBlob)
          .then(function () {
            var record = {
              resource_id: resourceId,
              resource_type: RESOURCE_TYPE_BINARY,
              mime_type: mimeType,
              workflow_id: workflowId,
              affordance_id: "",
              brief_id: "",
              lifecycle_state: LIFECYCLE_ACTIVE,
              byte_size: Number.isFinite(byteSize) && byteSize > 0 ? Math.floor(byteSize) : 0,
              original_filename: filename,
              created_at: timestamp,
              updated_at: timestamp
            };
            return backend.putMeta(record).then(function () {
              return { ok: true, resource_id: resourceId, record: record };
            });
          })
          .catch(function (err) {
            return backend.deletePayload(resourceId).then(function () {
              return {
                ok: false,
                code: "payload_persist_failed",
                message: (err && err.message) || "Payload persistence failed."
              };
            });
          });
      })
      .catch(function (err) {
        return {
          ok: false,
          code: "storage_unavailable",
          message: (err && err.message) || "Workflow resource storage unavailable."
        };
      });
  }

  function putTextResource(input) {
    var opts = input && typeof input === "object" ? input : {};
    var workflowId = asTrimmedString(opts.workflow_id || opts.workflowId);
    var slotKey = asTrimmedString(opts.slot_key || opts.slotKey);
    var textPayload = String(opts.text_payload != null ? opts.text_payload : opts.textPayload || "");
    var mimeType = asTrimmedString(opts.mime_type || opts.mimeType || "text/plain").toLowerCase();

    if (!workflowId || !slotKey || !textPayload.trim()) {
      return Promise.resolve({
        ok: false,
        code: "invalid_put_input",
        message: "Missing workflow, slot key, or text payload."
      });
    }

    return runWithStorageBackend(function (backend) {
      return backend.listMetaByWorkflow(workflowId).then(function (rows) {
        var existing = null;
        for (var i = 0; i < rows.length; i++) {
          var row = rows[i];
          if (
            row &&
            row.lifecycle_state === LIFECYCLE_ACTIVE &&
            row.resource_type === RESOURCE_TYPE_TEXT &&
            asTrimmedString(row.slot_key) === slotKey
          ) {
            existing = row;
            break;
          }
        }
        var resourceId = existing ? existing.resource_id : generateResourceId();
        var timestamp = nowIso();
        var record = {
          resource_id: resourceId,
          resource_type: RESOURCE_TYPE_TEXT,
          mime_type: mimeType,
          workflow_id: workflowId,
          affordance_id: "",
          brief_id: "",
          slot_key: slotKey,
          lifecycle_state: LIFECYCLE_ACTIVE,
          byte_size: textPayload.length,
          text_payload: textPayload,
          created_at: existing && existing.created_at ? existing.created_at : timestamp,
          updated_at: timestamp
        };
        return backend.putMeta(record).then(function () {
          return {
            ok: true,
            resource_id: resourceId,
            record: record,
            refs: buildWorkflowResourceRefs(
              rows
                .filter(function (r) {
                  return r.resource_id !== resourceId;
                })
                .concat([record])
            )
          };
        });
      });
    }).catch(function (err) {
      var quotaLike = isLikelyQuotaOrDiskFullError(err);
      return {
        ok: false,
        code: quotaLike ? "quota_exceeded" : "storage_unavailable",
        reason: quotaLike ? "quota_exceeded" : "storage_unavailable",
        message: String((err && err.message) || err || "Workflow resource storage unavailable."),
        error_name: String((err && err.name) || "")
      };
    });
  }

  function isRunGeneratedVisualJobImageRecord(row, workflowId) {
    var wid = asTrimmedString(workflowId);
    return !!(
      row &&
      wid &&
      asTrimmedString(row.workflow_id) === wid &&
      row.resource_type === RESOURCE_TYPE_BINARY &&
      /^image\//i.test(String(row.mime_type || "")) &&
      asTrimmedString(row.affordance_id)
    );
  }

  function deleteResourceRecordsWithBackend(backend, records) {
    var deleted = 0;
    var chain = Promise.resolve();
    (Array.isArray(records) ? records : []).forEach(function (row) {
      var resourceId = asTrimmedString(row && row.resource_id);
      if (!resourceId) return;
      chain = chain.then(function () {
        return backend
          .deletePayload(resourceId)
          .catch(function () {
            return { ok: false };
          })
          .then(function () {
            return backend.deleteMeta(resourceId).then(function () {
              deleted += 1;
            });
          });
      });
    });
    return chain.then(function () {
      return deleted;
    });
  }

  function listActiveResources(workflowId) {
    var wid = asTrimmedString(workflowId);
    if (!wid) return Promise.resolve([]);
    return getStorageBackend().then(function (backend) {
      return backend.listMetaByWorkflow(wid).then(function (rows) {
        return (rows || []).filter(function (row) {
          return row && row.lifecycle_state === LIFECYCLE_ACTIVE;
        });
      });
    });
  }

  function deleteResourcesForWorkflow(workflowId) {
    var wid = asTrimmedString(workflowId);
    if (!wid) {
      return Promise.resolve({
        ok: false,
        code: "missing_workflow_id",
        message: "Workflow id is required.",
        deleted_count: 0
      });
    }
    return getStorageBackend()
      .then(function (backend) {
        if (
          !backend ||
          typeof backend.listMetaByWorkflow !== "function" ||
          typeof backend.deletePayload !== "function" ||
          typeof backend.deleteMeta !== "function"
        ) {
          return {
            ok: false,
            code: "storage_backend_unsupported",
            message: "Resource backend does not support workflow deletion.",
            deleted_count: 0
          };
        }
        return backend.listMetaByWorkflow(wid).then(function (rows) {
          var records = Array.isArray(rows) ? rows.slice() : [];
          if (!records.length) {
            return {
              ok: true,
              workflow_id: wid,
              deleted_count: 0
            };
          }
          return deleteResourceRecordsWithBackend(backend, records).then(function (deleted) {
            return {
              ok: true,
              workflow_id: wid,
              deleted_count: deleted
            };
          });
        });
      })
      .catch(function (err) {
        return {
          ok: false,
          code: "resource_delete_failed",
          message: (err && err.message) || "Workflow resource cleanup failed.",
          deleted_count: 0
        };
      });
  }

  function deleteGeneratedVisualJobImagesForWorkflow(workflowId) {
    var wid = asTrimmedString(workflowId);
    if (!wid) {
      return Promise.resolve({
        ok: false,
        code: "missing_workflow_id",
        message: "Workflow id is required.",
        deleted_count: 0
      });
    }
    return getStorageBackend()
      .then(function (backend) {
        if (
          !backend ||
          typeof backend.listMetaByWorkflow !== "function" ||
          typeof backend.deletePayload !== "function" ||
          typeof backend.deleteMeta !== "function"
        ) {
          return {
            ok: false,
            code: "storage_backend_unsupported",
            message: "Resource backend does not support generated-image cleanup.",
            deleted_count: 0
          };
        }
        return backend.listMetaByWorkflow(wid).then(function (rows) {
          var targets = (Array.isArray(rows) ? rows : []).filter(function (row) {
            return isRunGeneratedVisualJobImageRecord(row, wid);
          });
          if (!targets.length) {
            return {
              ok: true,
              workflow_id: wid,
              deleted_count: 0
            };
          }
          return deleteResourceRecordsWithBackend(backend, targets).then(function (deleted) {
            return {
              ok: true,
              workflow_id: wid,
              deleted_count: deleted
            };
          });
        });
      })
      .catch(function (err) {
        return {
          ok: false,
          code: "generated_image_delete_failed",
          message: (err && err.message) || "Generated visual-job image cleanup failed.",
          deleted_count: 0
        };
      });
  }

  function isRunCaptureTextResourceRecord(row, workflowId) {
    var wid = asTrimmedString(workflowId);
    var slot = asTrimmedString(row && row.slot_key);
    return !!(
      row &&
      wid &&
      asTrimmedString(row.workflow_id) === wid &&
      row.resource_type === RESOURCE_TYPE_TEXT &&
      /^run_capture:/i.test(slot)
    );
  }

  /**
   * Clear-run-data owner cleanup: remove durable step capture text payloads only.
   * Does not delete authoring / visual-job resources.
   */
  function deleteRunCaptureTextResourcesForWorkflow(workflowId) {
    var wid = asTrimmedString(workflowId);
    if (!wid) {
      return Promise.resolve({
        ok: false,
        code: "missing_workflow_id",
        message: "Workflow id is required.",
        deleted_count: 0
      });
    }
    return getStorageBackend()
      .then(function (backend) {
        if (
          !backend ||
          typeof backend.listMetaByWorkflow !== "function" ||
          typeof backend.deletePayload !== "function" ||
          typeof backend.deleteMeta !== "function"
        ) {
          return {
            ok: false,
            code: "storage_backend_unsupported",
            message: "Resource backend does not support run-capture cleanup.",
            deleted_count: 0
          };
        }
        return backend.listMetaByWorkflow(wid).then(function (rows) {
          var targets = (Array.isArray(rows) ? rows : []).filter(function (row) {
            return isRunCaptureTextResourceRecord(row, wid);
          });
          if (!targets.length) {
            return {
              ok: true,
              workflow_id: wid,
              deleted_count: 0
            };
          }
          return deleteResourceRecordsWithBackend(backend, targets).then(function (deleted) {
            return {
              ok: true,
              workflow_id: wid,
              deleted_count: deleted
            };
          });
        });
      })
      .catch(function (err) {
        return {
          ok: false,
          code: "run_capture_delete_failed",
          message: (err && err.message) || "Run capture text cleanup failed.",
          deleted_count: 0
        };
      });
  }

  /**
   * Workflow duplication owner: copy every resource record (and binary payload) owned by
   * one workflow to another workflow identity. Each copy receives a fresh resource_id, so
   * the two workflows never share a record or payload and later edits/deletes are independent.
   *
   * options.remapSlotKey(slotKey) may rewrite a slot key (used to follow step-id remapping
   * for run-capture slots). Returns { ok, resource_id_map, copied_count } or { ok: false, ... }.
   * On failure every record created by this call is removed again (no partial copy).
   */
  function cloneResourcesForWorkflow(sourceWorkflowId, targetWorkflowId, options) {
    var sourceId = asTrimmedString(sourceWorkflowId);
    var targetId = asTrimmedString(targetWorkflowId);
    var opts = options && typeof options === "object" ? options : {};
    var remapSlotKey = typeof opts.remapSlotKey === "function" ? opts.remapSlotKey : null;
    var excludeSlotKey = typeof opts.excludeSlotKey === "function" ? opts.excludeSlotKey : null;
    if (!sourceId || !targetId || sourceId === targetId) {
      return Promise.resolve({
        ok: false,
        code: "invalid_clone_input",
        message: "Distinct source and target workflow ids are required.",
        resource_id_map: {},
        copied_count: 0
      });
    }
    return getStorageBackend()
      .then(function (backend) {
        if (
          !backend ||
          typeof backend.listMetaByWorkflow !== "function" ||
          typeof backend.getPayload !== "function" ||
          typeof backend.putPayload !== "function" ||
          typeof backend.putMeta !== "function" ||
          typeof backend.deletePayload !== "function" ||
          typeof backend.deleteMeta !== "function"
        ) {
          return {
            ok: false,
            code: "storage_backend_unsupported",
            message: "Resource backend does not support workflow cloning.",
            resource_id_map: {},
            copied_count: 0
          };
        }
        return backend.listMetaByWorkflow(sourceId).then(function (rows) {
          var records = Array.isArray(rows) ? rows.slice() : [];
          var idMap = {};
          var created = [];
          var chain = Promise.resolve();
          records.forEach(function (row) {
            var oldId = asTrimmedString(row && row.resource_id);
            if (!oldId) return;
            if (excludeSlotKey && excludeSlotKey(row.slot_key, row)) return;
            chain = chain.then(function () {
              var newId = generateResourceId();
              var timestamp = nowIso();
              var copy = JSON.parse(JSON.stringify(row));
              copy.resource_id = newId;
              copy.workflow_id = targetId;
              if (remapSlotKey && asTrimmedString(copy.slot_key)) {
                copy.slot_key = String(remapSlotKey(copy.slot_key) || copy.slot_key);
              }
              copy.updated_at = timestamp;
              if (!copy.created_at) copy.created_at = timestamp;
              var payloadStep =
                copy.resource_type === RESOURCE_TYPE_BINARY
                  ? backend.getPayload(oldId).then(function (blob) {
                      if (!blob) {
                        throw new Error("missing_payload_for_" + oldId);
                      }
                      return backend.putPayload(newId, blob);
                    })
                  : Promise.resolve();
              return payloadStep
                .then(function () {
                  created.push(newId);
                  return backend.putMeta(copy);
                })
                .then(function () {
                  idMap[oldId] = newId;
                });
            });
          });
          return chain
            .then(function () {
              return { ok: true, resource_id_map: idMap, copied_count: created.length };
            })
            .catch(function (err) {
              return deleteResourceRecordsWithBackend(
                backend,
                created.map(function (id) {
                  return { resource_id: id };
                })
              ).then(function () {
                return {
                  ok: false,
                  code: isLikelyQuotaOrDiskFullError(err) ? "quota_exceeded" : "resource_clone_failed",
                  message: String((err && err.message) || err || "Workflow resource clone failed."),
                  resource_id_map: {},
                  copied_count: 0
                };
              });
            });
        });
      })
      .catch(function (err) {
        return {
          ok: false,
          code: "resource_clone_failed",
          message: String((err && err.message) || err || "Workflow resource clone failed."),
          resource_id_map: {},
          copied_count: 0
        };
      });
  }

  function getResourceMetadata(resourceId) {
    return getStorageBackend().then(function (backend) {
      return backend.getMeta(asTrimmedString(resourceId));
    });
  }

  function getResourcePayload(resourceId) {
    return getStorageBackend().then(function (backend) {
      return backend.getPayload(asTrimmedString(resourceId));
    });
  }

  function getTextResourcePayload(resourceId) {
    return getResourceMetadata(resourceId).then(function (record) {
      if (!record || record.resource_type !== RESOURCE_TYPE_TEXT) return "";
      return String(record.text_payload || "");
    });
  }

  function buildImageInputFromResource(record, blob, brief, assetsMod) {
    return blobToDataUrl(blob, record.mime_type).then(function (dataUrl) {
      if (!/^data:image\/(?:png|jpeg|webp);base64,/i.test(dataUrl)) {
        return {
          ok: false,
          code: "invalid_payload_mime",
          message: "Stored payload is not a supported image data URL."
        };
      }
      var objectUrl = null;
      if (typeof URL !== "undefined" && typeof URL.createObjectURL === "function") {
        objectUrl = URL.createObjectURL(blob);
      }
      var imageInput = {
        filename: "visual." + (record.mime_type === "image/jpeg" ? "jpg" : record.mime_type === "image/webp" ? "webp" : "png"),
        mime_type: record.mime_type,
        byte_size: record.byte_size || blob.size || 0,
        width: 1,
        height: 1,
        render_source: { kind: "data_url", value: dataUrl },
        preview_source: objectUrl ? { kind: "object_url", value: objectUrl } : null
      };
      if (!brief || !assetsMod || typeof assetsMod.createVisualAssetAssociation !== "function") {
        return { ok: false, code: "missing_brief", message: "Brief not found for resource projection." };
      }
      var created = assetsMod.createVisualAssetAssociation(brief, imageInput, {
        intakeMethod: "file_picker"
      });
      if (!created.ok) return created;
      created.asset.resource_id = record.resource_id;
      return created;
    });
  }

  function hydrateVisualAssetsIntoWorkspace(input) {
    var opts = input && typeof input === "object" ? input : {};
    var workflowId = asTrimmedString(opts.workflow_id || opts.workflowId);
    var workspace = opts.workspace;
    var assetsMod = opts.assetsMod;
    var workspaceMod = opts.workspaceMod;

    if (!workflowId || !workspace || !assetsMod) {
      return Promise.resolve({ ok: false, code: "invalid_hydrate_input", hydrated: 0 });
    }

    var compilerResult = workspace.compilerResult || { briefs: [] };
    var diagnostics = [];

    return listActiveResources(workflowId).then(function (records) {
      if (!records.length) {
        return { ok: true, hydrated: 0, refs: [], diagnostics: diagnostics };
      }

      var chain = Promise.resolve();
      var hydrated = 0;

      records.forEach(function (record) {
        if (record.resource_type !== RESOURCE_TYPE_BINARY) {
          return;
        }
        if (!/^image\//i.test(String(record.mime_type || ""))) {
          return;
        }
        chain = chain.then(function () {
          var brief = findBriefByAffordanceId(compilerResult, record.affordance_id);
          if (!brief && record.brief_id) {
            var briefs =
              compilerResult && Array.isArray(compilerResult.briefs) ? compilerResult.briefs : [];
            for (var bi = 0; bi < briefs.length; bi++) {
              if (asTrimmedString(briefs[bi].brief_id) === asTrimmedString(record.brief_id)) {
                brief = briefs[bi];
                break;
              }
            }
          }
          if (!brief) {
            diagnostics.push({
              code: "missing_brief_for_resource",
              resource_id: record.resource_id,
              affordance_id: record.affordance_id
            });
            return null;
          }
          return getResourcePayload(record.resource_id).then(function (blob) {
            if (!blob) {
              diagnostics.push({
                code: "missing_payload",
                resource_id: record.resource_id,
                affordance_id: record.affordance_id
              });
              if (!workspace.assetErrorsByBriefId) workspace.assetErrorsByBriefId = {};
              workspace.assetErrorsByBriefId[brief.brief_id] = "Stored image payload is missing.";
              return null;
            }
            return buildImageInputFromResource(record, blob, brief, assetsMod).then(function (built) {
              if (!built.ok) {
                diagnostics.push({
                  code: built.code || "projection_failed",
                  resource_id: record.resource_id,
                  affordance_id: record.affordance_id
                });
                if (!workspace.assetErrorsByBriefId) workspace.assetErrorsByBriefId = {};
                workspace.assetErrorsByBriefId[brief.brief_id] =
                  built.message || "Could not project stored resource.";
                return null;
              }
              if (!workspace.assetsByBriefId) workspace.assetsByBriefId = {};
              workspace.assetsByBriefId[brief.brief_id] = built.asset;
              if (!workspace.assetErrorsByBriefId) workspace.assetErrorsByBriefId = {};
              workspace.assetErrorsByBriefId[brief.brief_id] = "";
              hydrated += 1;
              return built.asset;
            });
          });
        });
      });

      return chain.then(function () {
        if (workspaceMod && typeof workspaceMod.refreshVisualAssetManifest === "function") {
          workspaceMod.refreshVisualAssetManifest(workspace);
        } else if (typeof assetsMod.buildVisualAssetManifest === "function") {
          workspace.visualAssetManifest = assetsMod.buildVisualAssetManifest(
            compilerResult,
            workspace.assetsByBriefId || {}
          );
        }
        return {
          ok: true,
          hydrated: hydrated,
          refs: buildWorkflowResourceRefs(records),
          diagnostics: diagnostics
        };
      });
    });
  }

  function regenerateFreshExportHtml(page, manifest, pipelineFn) {
    if (typeof pipelineFn !== "function") {
      return Promise.resolve({ ok: false, code: "pipeline_unavailable" });
    }
    var rendered = pipelineFn(page, {
      visualAssets: manifest || null,
      skipWorkflowAssembly: true,
      applyCompositionValidation: false
    });
    if (!rendered || rendered.error || !rendered.html) {
      return Promise.resolve({
        ok: false,
        code: "render_failed",
        message: (rendered && rendered.error) || "Export render failed."
      });
    }
    return Promise.resolve({ ok: true, html: String(rendered.html || ""), rendered: rendered });
  }

  return {
    DB_NAME: DB_NAME,
    LIFECYCLE_ACTIVE: LIFECYCLE_ACTIVE,
    LIFECYCLE_SUPERSEDED: LIFECYCLE_SUPERSEDED,
    RESOURCE_TYPE_BINARY: RESOURCE_TYPE_BINARY,
    RESOURCE_TYPE_TEXT: RESOURCE_TYPE_TEXT,
    setStorageBackend: setStorageBackend,
    getStorageBackend: getStorageBackend,
    runWithStorageBackend: runWithStorageBackend,
    invalidateIndexedDbBackendCache: invalidateIndexedDbBackendCache,
    isClosedConnectionError: isClosedConnectionError,
    isLikelyQuotaOrDiskFullError: isLikelyQuotaOrDiskFullError,
    resetStorageBackendForTests: resetStorageBackendForTests,
    createMemoryStorageBackend: createMemoryStorageBackend,
    generateResourceId: generateResourceId,
    buildWorkflowResourceRefs: buildWorkflowResourceRefs,
    listActiveGeneratedImageResourceRefs: listActiveGeneratedImageResourceRefs,
    putBinaryResource: putBinaryResource,
    putBinaryFileResource: putBinaryFileResource,
    putTextResource: putTextResource,
    deleteResourcesForWorkflow: deleteResourcesForWorkflow,
    cloneResourcesForWorkflow: cloneResourcesForWorkflow,
    deleteGeneratedVisualJobImagesForWorkflow: deleteGeneratedVisualJobImagesForWorkflow,
    deleteRunCaptureTextResourcesForWorkflow: deleteRunCaptureTextResourcesForWorkflow,
    isRunGeneratedVisualJobImageRecord: isRunGeneratedVisualJobImageRecord,
    listActiveResources: listActiveResources,
    getResourceMetadata: getResourceMetadata,
    getResourcePayload: getResourcePayload,
    getTextResourcePayload: getTextResourcePayload,
    hydrateVisualAssetsIntoWorkspace: hydrateVisualAssetsIntoWorkspace,
    blobToDataUrl: blobToDataUrl,
    regenerateFreshExportHtml: regenerateFreshExportHtml
  };
});
