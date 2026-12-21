const DB_NAME = "textradeos-backup-folder";
const STORE_NAME = "settings";
const HANDLE_KEY = "directory-handle";

const openHandleStore = () => new Promise((resolve, reject) => {
  const request = indexedDB.open(DB_NAME, 1);
  request.onupgradeneeded = () => request.result.createObjectStore(STORE_NAME);
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error || new Error("Could not open backup folder settings"));
});

const storeHandle = async (handle) => {
  const database = await openHandleStore();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readwrite");
    const request = handle ? transaction.objectStore(STORE_NAME).put(handle, HANDLE_KEY) : transaction.objectStore(STORE_NAME).delete(HANDLE_KEY);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error || new Error("Could not save backup folder"));
    transaction.oncomplete = () => database.close();
    transaction.onerror = () => database.close();
  });
};

export const chooseBackupFolder = async () => {
  if (!window.showDirectoryPicker) throw new Error("Folder saving is not supported in this browser. Use Download to PC instead.");
  const handle = await window.showDirectoryPicker({ mode: "readwrite" });
  const permission = await handle.requestPermission({ mode: "readwrite" });
  if (permission !== "granted") throw new Error("Allow folder access to save backups there");
  await storeHandle(handle);
  return handle.name;
};

export const getBackupFolder = async () => {
  const database = await openHandleStore();
  return new Promise((resolve, reject) => {
    const request = database.transaction(STORE_NAME, "readonly").objectStore(STORE_NAME).get(HANDLE_KEY);
    request.onsuccess = () => { database.close(); resolve(request.result || null); };
    request.onerror = () => { database.close(); reject(request.error || new Error("Could not read backup folder")); };
  });
};

export const saveBackupInFolder = async (fileName, blob) => {
  const handle = await getBackupFolder();
  if (!handle) return false;
  let permission = await handle.queryPermission({ mode: "readwrite" });
  if (permission !== "granted") return false;
  const fileHandle = await handle.getFileHandle(fileName, { create: true });
  const writable = await fileHandle.createWritable();
  await writable.write(blob);
  await writable.close();
  return true;
};

export const clearBackupFolder = () => storeHandle(null);
