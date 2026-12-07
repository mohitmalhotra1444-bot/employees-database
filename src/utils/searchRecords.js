export function searchRecords(records, query) {
  const term = query.trim().toLocaleLowerCase();
  return term ? records.filter((record) => record.employeeName.toLocaleLowerCase().includes(term)) : records;
}
