export const rs = (n) => "Rs. " + Number(n || 0).toLocaleString("en-US");

export const initials = (name = "") =>
    name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "U";

// Download rows (array of arrays) as a CSV file that opens in Excel
export const downloadCSV = (filename, rows) => {
    const csv = rows
        .map((row) => row.map((cell) => '"' + String(cell ?? "").replace(/"/g, '""') + '"').join(","))
        .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
    URL.revokeObjectURL(link.href);
};
