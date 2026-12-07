import { useCallback, useEffect, useState } from 'react';
import { STORAGE_KEY } from '../constants.js';
import { createRecord, loadRecords, saveRecords } from '../services/recordStore.js';

// Owns the employee record list and keeps it in sync with Local Storage.
export function useRecords() {
  const [records, setRecords] = useState(() => loadRecords());
  const [storageError, setStorageError] = useState(false);

  // Persist every change.
  useEffect(() => {
    setStorageError(!saveRecords(records));
  }, [records]);

  // Pick up changes made in other browser tabs.
  useEffect(() => {
    function handleStorage(event) {
      if (event.key === null || event.key === STORAGE_KEY) {
        setRecords(loadRecords());
      }
    }
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const addRecord = useCallback((values) => {
    const record = createRecord(values);
    setRecords((previous) => [record, ...previous]);
    return record;
  }, []);

  const deleteRecord = useCallback((id) => {
    setRecords((previous) => previous.filter((record) => record.id !== id));
  }, []);

  return { records, addRecord, deleteRecord, storageError };
}
