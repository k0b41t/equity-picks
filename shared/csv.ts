// shared/csv.ts — reads student names out of a CSV roster file.
//
// Gradebooks export CSV files with many columns (ID numbers, emails,
// grades...). Equity Picks keeps NAMES ONLY (see SPEC.md), so this file:
//   - finds the name column(s) by their header and reads only those,
//   - never reads a column whose header mentions an ID or number,
//   - skips any value that looks like an ID number.
//
// Accepted layouts (headers can be any capitalization):
//   1. A "name" column (also "student name", "student", "full name").
//   2. "first name" + "last name" columns -> "First Last".
//   3. A single column with no recognizable header -> every row is a name.

import { cleanName, looksLikeStudentId } from "./roster";

// The template teachers can download. Fake sample names only.
export const CSV_TEMPLATE = "name\r\nStudent A\r\nStudent B\r\nStudent C\r\n";
export const CSV_TEMPLATE_FILENAME = "equity-picks-roster-template.csv";

// Splits CSV text into rows of cells. Handles quoted cells ("Lee, Sam"),
// doubled quotes inside quotes (""), and Windows/Mac/Unix line endings.
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;
  const input = text.replace(/^﻿/, ""); // drop the invisible "BOM" Excel adds

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (inQuotes) {
      if (ch === '"' && input[i + 1] === '"') {
        cell += '"'; // "" inside quotes means one real quote mark
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && input[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }
  if (cell !== "" || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  // Ignore completely empty lines.
  return rows.filter((r) => r.some((c) => c.trim() !== ""));
}

const NAME_HEADERS = ["name", "names", "student name", "student names", "student", "students", "full name", "student full name"];
const FIRST_HEADERS = ["first name", "first", "given name", "student first name", "firstname"];
const LAST_HEADERS = ["last name", "last", "surname", "family name", "student last name", "lastname"];

// Headers that mean "this column is an ID" — never read these.
// Matches e.g. "student id", "id", "perm number", "student #".
// (Headers are already lowercased, with _ and - turned into spaces.)
function isIdHeader(header: string): boolean {
  return /\b(id|ids|number|no)\b|#/.test(header);
}

function normalizeHeader(header: string): string {
  return cleanName(header).toLowerCase().replace(/[_-]+/g, " ");
}

export type CsvNames = {
  names: string[]; // cleaned names, ready to save
  skipped: number; // values skipped because they looked like ID numbers
  problem: string | null; // a message if the file couldn't be understood
};

export function namesFromCsv(text: string): CsvNames {
  const rows = parseCsv(text);
  if (rows.length === 0) return { names: [], skipped: 0, problem: "That file is empty." };

  const headers = rows[0].map(normalizeHeader);
  const find = (options: string[]) =>
    headers.findIndex((h) => options.includes(h) && !isIdHeader(h));

  // Which cells make up a name, and whether the first row is a header row.
  let pickName: (row: string[]) => string;
  let dataRows: string[][];

  const nameCol = find(NAME_HEADERS);
  const firstCol = find(FIRST_HEADERS);
  const lastCol = find(LAST_HEADERS);

  if (nameCol >= 0) {
    pickName = (row) => row[nameCol] ?? "";
    dataRows = rows.slice(1);
  } else if (firstCol >= 0 && lastCol >= 0) {
    pickName = (row) => `${row[firstCol] ?? ""} ${row[lastCol] ?? ""}`;
    dataRows = rows.slice(1);
  } else if (rows.every((r) => r.length === 1)) {
    // A plain list. If the first line is a header like "Roster" we can't tell,
    // so keep it — the teacher reviews the names before saving anyway.
    // An ID header means this is a list of IDs, which we refuse.
    if (isIdHeader(headers[0])) {
      return { names: [], skipped: 0, problem: "That file looks like a list of student IDs. Equity Picks stores names only." };
    }
    pickName = (row) => row[0];
    dataRows = rows;
  } else {
    return {
      names: [],
      skipped: 0,
      problem:
        'Couldn\'t find a "name" column (or "first name" and "last name" columns). Download the template to see the format.',
    };
  }

  const names: string[] = [];
  let skipped = 0;
  for (const row of dataRows) {
    const name = cleanName(pickName(row));
    if (name === "") continue;
    if (looksLikeStudentId(name)) {
      skipped++;
      continue;
    }
    names.push(name);
  }
  return { names, skipped, problem: null };
}
