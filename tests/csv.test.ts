// tests/csv.test.ts — checks that CSV import reads names only.
// Run all tests with:  npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { CSV_TEMPLATE, namesFromCsv, parseCsv } from "../shared/csv";

test("the downloadable template imports cleanly", () => {
  assert.deepEqual(namesFromCsv(CSV_TEMPLATE), {
    names: ["Student A", "Student B", "Student C"],
    skipped: 0,
    problem: null,
  });
  assert.ok(!/id/i.test(CSV_TEMPLATE), "the template must not have an ID column");
});

test("parses quotes, commas inside quotes, and every kind of line ending", () => {
  assert.deepEqual(parseCsv('a,"b, c","say ""hi"""\r\nd,e,f\rg,h,i\n\n'), [
    ["a", "b, c", 'say "hi"'],
    ["d", "e", "f"],
    ["g", "h", "i"],
  ]);
  assert.deepEqual(parseCsv("﻿name\nStudent A"), [["name"], ["Student A"]]);
});

test("reads only the name column from a gradebook export, never the IDs", () => {
  const csv = [
    "Student ID,Name,Email,Grade",
    "1234567,Student A,a@example.com,90",
    "7654321,Student B,b@example.com,85",
  ].join("\n");
  const result = namesFromCsv(csv);
  assert.deepEqual(result.names, ["Student A", "Student B"]);
  assert.ok(!result.names.join(" ").match(/\d/), "no ID digits may leak into names");
});

test("combines first and last name columns", () => {
  const csv = "ID,Last Name,First Name\n111111,Lee,Student A\n222222,Kim,Student B";
  assert.deepEqual(namesFromCsv(csv).names, ["Student A Lee", "Student B Kim"]);
});

test("header names are matched in any capitalization and spacing", () => {
  assert.deepEqual(namesFromCsv("STUDENT_NAME\nStudent A").names, ["Student A"]);
  assert.deepEqual(namesFromCsv("  Full Name \nStudent A").names, ["Student A"]);
});

test("a single column with no header is read as a plain list", () => {
  assert.deepEqual(namesFromCsv("Student A\nStudent B\n").names, ["Student A", "Student B"]);
});

test("values that look like ID numbers are skipped and counted", () => {
  const result = namesFromCsv("name\nStudent A\n9876543\nStudent B 12345\nStudent C");
  assert.deepEqual(result.names, ["Student A", "Student C"]);
  assert.equal(result.skipped, 2);
});

test("a list of IDs is refused outright", () => {
  const result = namesFromCsv("Student ID\n1234567\n7654321");
  assert.deepEqual(result.names, []);
  assert.match(result.problem!, /IDs/);
});

test("a file with no name column gets a helpful message", () => {
  const result = namesFromCsv("Email,Grade\na@example.com,90");
  assert.deepEqual(result.names, []);
  assert.match(result.problem!, /template/);
});

test("an empty file gets a helpful message", () => {
  assert.match(namesFromCsv("").problem!, /empty/);
  assert.match(namesFromCsv("\n\n").problem!, /empty/);
});

test("blank names and extra spaces are tidied", () => {
  assert.deepEqual(namesFromCsv('name\n"  Student   A "\n,\n""\nStudent B').names, ["Student A", "Student B"]);
});
