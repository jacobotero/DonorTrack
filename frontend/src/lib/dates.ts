// Donation and letter dates are plain calendar dates that the API sends as UTC
// midnight. Formatting them in local time shows the previous day anywhere west
// of UTC (all of the US), so always format in UTC.
export function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

// YYYY-MM-DD for the user's own calendar day. toISOString() would give the UTC
// day, which is already tomorrow during US evenings.
export function toDateInputValue(date: Date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}
