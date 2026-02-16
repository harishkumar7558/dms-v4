export function formatDateTime(date) {
  const pad = (num) => (num < 10 ? "0" + num : num);
  return (
    date.getFullYear() +
    "-" +
    pad(date.getMonth() + 1) +
    "-" +
    pad(date.getDate()) +
    "T" +
    pad(date.getHours()) +
    ":" +
    pad(date.getMinutes()) +
    ":" +
    pad(date.getSeconds())
  );
}

// Formats the date into { day, month, year, daysRemaining }
export const formatDateParts = (dateString) => {
  if (!dateString) return null;

  const date = new Date(dateString);

  const day = ("0" + date.getDate()).slice(-2);
  const month = date.toLocaleString("default", { month: "short" });
  const year = date.getFullYear();

  // Calculate days remaining (optional use-case)
  const currentDate = new Date();
  const timeDiff = date - currentDate;
  const daysRemaining = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));

  return { day, month, year, daysRemaining };
};

export const convertDayMonthYear = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  const day = ("0" + date.getDate()).slice(-2);
  const month = date.toLocaleString("default", { month: "short" });
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
};

// Utility function to convert the service date to "YYYY-MM-DD"
export const convertServiceDate = (serviceDate) => {
  if (!serviceDate) return "";
  // Extract the number between the parentheses
  const timestampMatch = serviceDate.match(/\d+/);
  if (!timestampMatch) return "";
  const timestamp = parseInt(timestampMatch[0], 10);
  const date = new Date(timestamp);

  // Format date as YYYY-MM-DD using local time
  const year = date.getFullYear();
  const month = ("0" + (date.getMonth() + 1)).slice(-2);
  const day = ("0" + date.getDate()).slice(-2);
  return `${year}-${month}-${day}`;
};
export const convertServiceDate1 = (serviceDate) => {
  if (!serviceDate) return "";
  // Extract the number between the parentheses
  const timestampMatch = serviceDate.match(/\d+/);
  if (!timestampMatch) return "";
  const timestamp = parseInt(timestampMatch[0], 10);
  const date = new Date(timestamp);

  // Format date as DD-MMM-YYYY using local time
  const day = ("0" + date.getDate()).slice(-2);
  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const month = monthNames[date.getMonth()];
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
};

export const removeTimeFromDate = (serviceDate) => {
  if (!serviceDate) return "";

  // If date already contains space between date and time
  if (typeof serviceDate === "string" && serviceDate.includes(" ")) {
    return serviceDate.split(" ")[0]; // "09-Feb-2026"
  }

  return serviceDate; // fallback
};

export const getRelativeTime = (dateString) => {
  if (!dateString) return "N/A";

  const now = new Date();
  const past = new Date(dateString);

  const diffInSeconds = Math.floor((now - past) / 1000);

  const intervals = [
    { label: "year", seconds: 31536000 },
    { label: "month", seconds: 2592000 },
    { label: "day", seconds: 86400 },
    { label: "hour", seconds: 3600 },
    { label: "minute", seconds: 60 },
    { label: "second", seconds: 1 },
  ];

  for (const interval of intervals) {
    const count = Math.floor(diffInSeconds / interval.seconds);
    if (count > 0) {
      return `${count} ${interval.label}${count > 1 ? "s" : ""} ago`;
    }
  }

  return "Just now";
};
