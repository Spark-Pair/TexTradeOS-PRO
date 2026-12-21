import { ArchiveRestore, CalendarClock, CloudUpload, Database, Download, FolderOpen, HardDrive, RefreshCcw, Save, Upload } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import PageHeader from "../components/PageHeader";
import Button from "../components/Button";
import Checkbox from "../components/Checkbox";
import Input from "../components/Input";
import Select from "../components/Select";
import { useToast } from "../context/ToastContext";
import { downloadSystemBackup, fetchSystemCommand, fetchSystemStatus, requestSystemCommand, saveBackupDrive, saveBackupSchedule, uploadBackupToDrive, uploadSystemRestore, verifyBackupDrive, waitForCommand } from "../api/system";
import { chooseBackupFolder, getBackupFolder, saveBackupInFolder } from "../utils/backupFolder";

const formatBytes = (value) => { const bytes = Number(value || 0); if (bytes < 1024) return `${bytes} B`; if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} KB`; return `${(bytes / 1024 ** 2).toFixed(1)} MB`; };
const formatScheduleDate = (value, timezone) => { if (!value) return ""; try { return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short", timeZone: timezone || undefined }).format(new Date(value)); } catch { return new Date(value).toLocaleString(); } };

export default function BackupPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [schedule, setSchedule] = useState({ enabled: false, frequency: "daily", intervalDays: 1, time: "02:00", weekday: 1, monthDay: 1, retentionCount: 10 });
  const [savingSchedule, setSavingSchedule] = useState(false);
  const [backupFolder, setBackupFolder] = useState("");
  const [drive, setDrive] = useState({ enabled: false, folderId: "", clientId: "", clientSecret: "", refreshToken: "" });
  const [driveStatus, setDriveStatus] = useState(null);
  const [driveBusy, setDriveBusy] = useState(false);
  const scheduledRunRef = useRef(undefined);
  const restoreInputRef = useRef(null);

  const refresh = useCallback(async () => { try { const { data } = await fetchSystemStatus(); setStatus(data); if (data.backupSchedule) { setSchedule(data.backupSchedule); if (scheduledRunRef.current === undefined) scheduledRunRef.current = data.backupSchedule.lastRunAt || ""; } if (data.backupDrive) { setDriveStatus(data.backupDrive); setDrive((current) => ({ ...current, enabled: data.backupDrive.enabled, folderId: data.backupDrive.folderId || "" })); } } catch { showToast({ type: "error", message: "Failed to load backup status" }); } finally { setLoading(false); } }, [showToast]);
  useEffect(() => { refresh(); }, [refresh]);
  useEffect(() => { getBackupFolder().then((handle) => setBackupFolder(handle?.name || "")).catch(() => {}); }, []);
  const backupToast = useCallback((name, message, title = "Database backup ready") => showToast({
    type: "success", title, message, duration: 10000, action: {
      label: "View backup",
      onClick: () => {
        navigate(`/backup?backup=${encodeURIComponent(name)}`);
        window.setTimeout(() => document.getElementById(`backup-${name}`)?.scrollIntoView({ behavior: "smooth", block: "center" }), 250);
      },
    },
  }), [navigate, showToast]);
  useEffect(() => {
    const poll = async () => {
      try {
        const { data } = await fetchSystemStatus();
        setStatus(data);
        if (!data.backupSchedule) return;
        const currentRun = data.backupSchedule.lastRunAt || "";
        if (scheduledRunRef.current === undefined) {
          scheduledRunRef.current = currentRun;
          return;
        }
        if (!currentRun || currentRun === scheduledRunRef.current) return;
        scheduledRunRef.current = currentRun;
        if (data.backupSchedule.lastState === "completed" && data.backupSchedule.lastBackup) {
          const name = data.backupSchedule.lastBackup;
          const { data: backupBlob } = await downloadSystemBackup(name);
          let savedInFolder = false;
          try { savedInFolder = await saveBackupInFolder(name, backupBlob); } catch { savedInFolder = false; }
          if (!savedInFolder) {
            const url = URL.createObjectURL(backupBlob);
            const link = document.createElement("a"); link.href = url; link.download = name;
            document.body.appendChild(link); link.click(); link.remove();
            window.setTimeout(() => URL.revokeObjectURL(url), 1500);
          }
          backupToast(name, savedInFolder ? `Scheduled backup saved to ${backupFolder || "your selected folder"}.` : "Scheduled backup downloaded to this PC’s browser Downloads folder.");
        } else if (data.backupSchedule.lastState === "failed") {
          showToast({ type: "error", message: data.backupSchedule.lastMessage || "Scheduled backup failed" });
        }
      } catch {
        // A temporary network failure should not interrupt the visible page.
      }
    };
    const timer = window.setInterval(poll, 20000);
    return () => window.clearInterval(timer);
  }, [backupFolder, backupToast, showToast]);
  const saveBackupToPc = async (backup, { notify = true } = {}) => {
    const { data } = await downloadSystemBackup(backup.name);
    let savedInChosenFolder = false;
    try { savedInChosenFolder = await saveBackupInFolder(backup.name, data); } catch { savedInChosenFolder = false; }
    if (!savedInChosenFolder) {
      const url = URL.createObjectURL(data);
      const link = document.createElement("a");
      link.href = url;
      link.download = backup.name;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    }
    if (notify) backupToast(backup.name, savedInChosenFolder ? `Saved to ${backupFolder || "your selected folder"}.` : "Downloaded to this PC’s browser Downloads folder.");
    return savedInChosenFolder;
  };
  const runCommand = async (type, payload = {}) => {
    if (busy) return;
    setBusy(type);
    try {
      const { data } = await requestSystemCommand(type, payload);
      if (type !== "restore" || data.execution === "local") {
        const timeout = type === "backup" || type === "restore" ? 300000 : 30000;
        const result = await waitForCommand(fetchSystemCommand, data.id, timeout);
        await refresh();
        if (type === "backup") {
          const backupName = result.result?.backup || result.result?.path?.split(/[\\/]/).pop();
          if (!backupName) throw new Error("Backup was created but its file name was not returned");
          if (driveStatus?.enabled) {
            try { const { data: uploaded } = await uploadBackupToDrive(backupName); setDriveStatus(uploaded.drive); }
            catch (error) { showToast({ type: "warning", message: `Backup is saved locally, but Google Drive upload failed: ${error?.response?.data?.message || error.message}` }); }
          }
          await saveBackupToPc({ name: backupName });
        } else showToast({ type: "success", message: type === "restore" ? "Restore started. TexTradeOS PRO will reconnect automatically." : "Operation completed" });
      } else showToast({ type: "success", message: "Restore started. TexTradeOS PRO will reconnect automatically." });
    } catch (error) {
      showToast({ type: "error", message: error?.response?.data?.message || error.message || "Backup operation failed" });
    } finally { setBusy(""); }
  };
  const saveSchedule = async () => { setSavingSchedule(true); try { const [{ data: savedSchedule }, { data: savedDrive }] = await Promise.all([saveBackupSchedule(schedule), saveBackupDrive(drive)]); setSchedule(savedSchedule); setDriveStatus(savedDrive); setStatus((current) => current ? { ...current, backupSchedule: savedSchedule, backupDrive: savedDrive } : current); showToast({ type: "success", message: "Backup settings saved" }); } catch (error) { showToast({ type: "error", message: error?.response?.data?.message || "Could not save backup settings" }); } finally { setSavingSchedule(false); } };
  const selectBackupFolder = async () => { try { const name = await chooseBackupFolder(); setBackupFolder(name); showToast({ type: "success", message: `Automatic backup saving enabled for ${name}` }); } catch (error) { if (error?.name !== "AbortError") showToast({ type: "error", message: error.message || "Could not select backup folder" }); } };
  const saveDriveSettings = async (verify = false) => {
    setDriveBusy(true);
    try {
      const { data } = await saveBackupDrive(drive);
      setDriveStatus(data);
      if (verify) {
        const { data: verification } = await verifyBackupDrive();
        showToast({ type: "success", message: `Google Drive connected: ${verification.account}` });
      } else showToast({ type: "success", message: "Google Drive backup settings saved" });
    } catch (error) { showToast({ type: "error", message: error?.response?.data?.message || "Could not save Google Drive settings" }); }
    finally { setDriveBusy(false); }
  };
  const downloadBackup = async (backup) => { if (busy) return; setBusy(`download:${backup.name}`); try { await saveBackupToPc(backup); } catch (error) { showToast({ type: "error", message: error?.response?.data?.message || "Backup download failed" }); } finally { setBusy(""); } };
  const restoreFromComputer = async (event) => { const file = event.target.files?.[0]; event.target.value = ""; if (!file || busy || !window.confirm(`Replace the current database with ${file.name}?`)) return; setBusy("restore-upload"); try { const { data } = await uploadSystemRestore(file); if (data.execution === "local") { await waitForCommand(fetchSystemCommand, data.id, 300000); await refresh(); } showToast({ type: "success", message: "Restore started. TexTradeOS PRO will reconnect automatically." }); } catch (error) { showToast({ type: "error", message: error?.response?.data?.message || error.message }); } finally { setBusy(""); } };

  const backups = status?.backups || [];
  const backupBusy = busy === "backup";
  return <div className="relative z-10 mx-auto flex h-full min-h-0 max-w-7xl flex-col">
    <PageHeader title="Backup" subtitle="Create, download and restore local database snapshots." rightContent={<Button outline icon={RefreshCcw} disabled={Boolean(busy)} onClick={refresh}>Refresh</Button>} />
    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-8">
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-300 bg-white px-4 py-3">
        <div className="flex min-w-0 items-center gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-teal-50 text-teal-700"><Database size={17} /></span><div><p className="text-sm font-semibold text-gray-800">Database backup</p><p className="text-xs text-gray-500">{loading ? "Checking database…" : `${formatBytes(status?.databaseSize)} · ${backups.length} backup${backups.length === 1 ? "" : "s"}`}</p></div></div>
        <div className="flex flex-wrap items-center gap-2"><Button size="sm" icon={Database} loading={backupBusy} disabled={Boolean(busy) && !backupBusy} onClick={() => runCommand("backup")}>{backupBusy ? "Creating…" : "Create backup"}</Button><Button size="sm" outline icon={Upload} disabled={Boolean(busy)} loading={busy === "restore-upload"} onClick={() => restoreInputRef.current?.click()}>Restore</Button><input ref={restoreInputRef} type="file" accept=".sqlite,.db,application/x-sqlite3" className="hidden" onChange={restoreFromComputer} disabled={Boolean(busy)} /></div>
      </section>
      <section className="mt-4 rounded-2xl border border-gray-300 bg-white p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5"><span className="grid h-8 w-8 place-items-center rounded-lg bg-teal-50 text-teal-700"><CalendarClock size={17} /></span><h2 className="text-sm font-semibold text-gray-900">Backup settings</h2></div>
          <Checkbox id="automatic-backup-enabled" checked={schedule.enabled} onChange={(enabled) => setSchedule({ ...schedule, enabled })} label="Automatic backup" />
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Select label="Frequency" value={schedule.frequency} onChange={(frequency) => setSchedule({ ...schedule, frequency })} options={[{ value: "daily", label: "Daily" }, { value: "weekly", label: "Weekly" }, { value: "monthly", label: "Monthly" }, { value: "every_n_days", label: "Every N days" }]} />
          {schedule.frequency === "every_n_days" && <Input label="Repeat every (days)" type="number" min="1" max="365" value={schedule.intervalDays} onChange={(event) => setSchedule({ ...schedule, intervalDays: Number(event.target.value) })} />}
          {schedule.frequency === "weekly" && <Select label="Day" value={schedule.weekday} onChange={(weekday) => setSchedule({ ...schedule, weekday })} options={["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].map((day, value) => ({ value, label: day }))} />}
          {schedule.frequency === "monthly" && <Input label="Day of month" type="number" min="1" max="31" value={schedule.monthDay} onChange={(event) => setSchedule({ ...schedule, monthDay: Number(event.target.value) })} />}
          <Input label="Time" type="time" value={schedule.time} onChange={(event) => setSchedule({ ...schedule, time: event.target.value })} />
          <Select label="Keep" value={schedule.retentionCount} onChange={(retentionCount) => setSchedule({ ...schedule, retentionCount })} options={[3, 5, 7, 10].map((count) => ({ value: count, label: `${count} backups` }))} />
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-gray-100 pt-3 text-xs">
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1 text-gray-500"><span>{schedule.enabled && status?.backupSchedule?.nextRunAt ? `Next: ${formatScheduleDate(status.backupSchedule.nextRunAt, status.backupSchedule.timezone)}` : "Schedule off"}</span><span>{status?.backupSchedule?.timezone || ""}</span>{status?.backupSchedule?.lastState !== "never" && <span className="truncate">{status?.backupSchedule?.lastMessage}</span>}</div>
          <Button size="sm" icon={Save} loading={savingSchedule} disabled={savingSchedule} onClick={saveSchedule}>Save settings</Button>
        </div>
        <div className="mt-3 grid gap-2 border-t border-gray-100 pt-3 md:grid-cols-2">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-gray-50 px-3 py-2">
            <div className="flex min-w-0 items-center gap-2"><FolderOpen size={16} className="shrink-0 text-sky-700" /><span className="truncate text-xs text-gray-600">{backupFolder ? `PC folder: ${backupFolder}` : "PC: browser Downloads folder"}</span></div>
            <Button size="sm" outline icon={FolderOpen} onClick={selectBackupFolder}>{backupFolder ? "Change" : "Choose"}</Button>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-gray-50 px-3 py-2">
            <div className="flex min-w-0 items-center gap-2"><CloudUpload size={16} className="shrink-0 text-teal-700" /><span className={`truncate text-xs ${driveStatus?.connected ? "text-emerald-700" : "text-gray-600"}`}>{driveStatus?.connected ? "Google Drive connected" : "Google Drive not connected"}</span></div>
            <Checkbox id="backup-drive-enabled" checked={drive.enabled} onChange={(enabled) => setDrive({ ...drive, enabled })} label="Auto-upload" />
          </div>
        </div>
        <details className="mt-2 rounded-xl border border-gray-200 px-3 py-2">
          <summary className="cursor-pointer text-xs font-medium text-gray-600">Developer setup · one time per installation</summary>
          <p className="mt-2 text-xs leading-5 text-gray-500">Connect once on this installation. Google requires an OAuth app and offline refresh token for scheduled uploads. Setup links: <a className="text-teal-700 underline" href="https://console.cloud.google.com/apis/library/drive.googleapis.com" target="_blank" rel="noreferrer">enable Drive API</a>, <a className="text-teal-700 underline" href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noreferrer">OAuth credentials</a>, <a className="text-teal-700 underline" href="https://developers.google.com/oauthplayground/" target="_blank" rel="noreferrer">refresh token guide</a>.</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <Input label="OAuth client ID" required={false} value={drive.clientId} onChange={(event) => setDrive({ ...drive, clientId: event.target.value })} placeholder={driveStatus?.connected ? "Saved; blank keeps current" : ""} />
            <Input label="OAuth client secret" type="password" required={false} value={drive.clientSecret} onChange={(event) => setDrive({ ...drive, clientSecret: event.target.value })} placeholder={driveStatus?.connected ? "Saved; blank keeps current" : ""} />
            <Input label="Refresh token" type="password" required={false} value={drive.refreshToken} onChange={(event) => setDrive({ ...drive, refreshToken: event.target.value })} placeholder={driveStatus?.connected ? "Saved; blank keeps current" : ""} />
            <Input label="Drive folder ID (optional)" required={false} value={drive.folderId} onChange={(event) => setDrive({ ...drive, folderId: event.target.value })} placeholder="Blank uses My Drive" />
          </div>
          {driveStatus?.lastUploadedFile && <p className="mt-2 text-xs text-gray-500">Last upload: {driveStatus.lastUploadedFile}{driveStatus.lastUploadedAt ? ` · ${formatScheduleDate(driveStatus.lastUploadedAt, status?.backupSchedule?.timezone)}` : ""}</p>}
          {driveStatus?.lastError && <p className="mt-2 text-xs text-red-600">{driveStatus.lastError}</p>}
          <div className="mt-3 flex flex-wrap justify-end gap-2"><Button size="sm" outline disabled={driveBusy} loading={driveBusy} onClick={() => saveDriveSettings(true)}>Save & Verify Drive</Button></div>
        </details>
      </section>
      <section className="mt-4 overflow-hidden rounded-3xl border border-gray-300 bg-white"><div className="icon-section-header flex items-center gap-3 border-b border-gray-200 bg-gray-50 py-4"><span className="grid h-9 w-9 place-items-center rounded-xl border border-gray-200 bg-white text-gray-500"><ArchiveRestore size={17} /></span><div><h2 className="text-sm font-semibold text-gray-800">Available backups</h2><p className="mt-0.5 text-xs text-gray-400">Download a snapshot or restore it when needed.</p></div><span className="ml-auto text-xs text-gray-400">{backups.length} total</span></div>{loading ? <div className="py-12 text-center text-sm text-gray-400">Loading backups...</div> : !backups.length ? <div className="py-12 text-center text-sm text-gray-400">No backups created yet.</div> : <div className="divide-y divide-gray-200">{backups.map((backup) => <div id={`backup-${backup.name}`} key={backup.name} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 hover:bg-gray-50/80 sm:px-6"><div className="min-w-0"><p className="truncate text-sm font-medium text-gray-800">{backup.name}</p><p className="mt-0.5 text-xs text-gray-400">{formatBytes(backup.size)}</p></div><div className="flex items-center gap-2"><Button size="sm" outline icon={Download} loading={busy === `download:${backup.name}`} disabled={Boolean(busy) && busy !== `download:${backup.name}`} onClick={() => downloadBackup(backup)}>Download</Button><Button size="sm" outline variant="warning" icon={ArchiveRestore} loading={busy === "restore"} disabled={Boolean(busy) && busy !== "restore"} onClick={() => { if (window.confirm("Replace the current database with this backup?")) runCommand("restore", { backup: backup.name }); }}>Restore</Button></div></div>)}</div>}</section>
    </div>
  </div>;
}
