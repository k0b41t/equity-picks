// shared/picker.ts — the fairness rules for picking students.
//
// These are plain functions with no database or page code in them, so they
// are easy to read and easy to test (see tests/picker.test.ts).
//
// How fairness works:
//   - A "round" is the whole class in a random order (the "queue").
//   - Each pick takes the next student off the front of the queue.
//   - Nobody is picked twice until the queue is empty, i.e. until everyone
//     in the class has had a turn.
//   - When the queue empties, a new round is shuffled straight away, so the
//     "Up next" display always has someone to show. The student who was just
//     picked is never first in the new round (no back-to-back repeats).
//
// Students are referred to by their database ID (not their name), so two
// students with the same name are still treated as different people.

// A source of random numbers between 0 (included) and 1 (excluded).
// Normally Math.random; tests pass their own so results are predictable.
export type RandomFn = () => number;

// Returns a random whole number from 0 up to (but not including) `max`.
function randomIndex(max: number, random: RandomFn): number {
  return Math.min(max - 1, Math.floor(random() * max));
}

// Puts a list in a random order. Every order is equally likely
// (this is the classic "Fisher–Yates" shuffle). The original list is not changed.
export function shuffle<T>(items: readonly T[], random: RandomFn = Math.random): T[] {
  const result = items.slice();
  // Walk backwards; swap each spot with a random spot at or before it.
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1, random);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// Shuffles a new round for the whole class.
// `lastPicked` is the student picked most recently (or null). If they land in
// first place, we swap them with a random other student so they don't get
// called on twice in a row.
export function newRound(
  studentIds: readonly string[],
  lastPicked: string | null,
  random: RandomFn = Math.random,
): string[] {
  const round = shuffle(studentIds, random);
  if (round.length > 1 && lastPicked !== null && round[0] === lastPicked) {
    const swapWith = 1 + randomIndex(round.length - 1, random);
    [round[0], round[swapWith]] = [round[swapWith], round[0]];
  }
  return round;
}

// The saved progress for one class.
export type PickState = {
  queue: string[]; // students still waiting their turn this round, in order
  selected: string | null; // the student shown in the "Selected" display
};

// Makes one pick. Returns the new state; the picked student is `selected`.
// `studentIds` is the class as it is right now, so anyone removed from the
// class since the round started is quietly skipped.
// Returns `selected: null` only if the class has no students.
export function pickNext(
  state: PickState,
  studentIds: readonly string[],
  random: RandomFn = Math.random,
): PickState {
  if (studentIds.length === 0) return { queue: [], selected: null };

  const inClass = new Set(studentIds);
  let queue = state.queue.filter((id) => inClass.has(id));
  // Nothing left in this round (shouldn't normally happen, because we reshuffle
  // as soon as a round ends — but be safe): start a fresh round.
  if (queue.length === 0) queue = newRound(studentIds, state.selected, random);

  const [picked, ...rest] = queue;
  // Round over? Shuffle the next one now so "Up next" always has an answer.
  const nextQueue = rest.length > 0 ? rest : newRound(studentIds, picked, random);
  return { queue: nextQueue, selected: picked };
}

// A student joined the class: put them at a random spot among the students
// who haven't been picked yet this round, so they get a turn this round too.
export function addToRound(
  state: PickState,
  newIds: readonly string[],
  random: RandomFn = Math.random,
): PickState {
  const queue = state.queue.slice();
  for (const id of newIds) {
    if (queue.includes(id)) continue;
    queue.splice(randomIndex(queue.length + 1, random), 0, id);
  }
  return { queue, selected: state.selected };
}

// A student left the class: take them out of the round, and clear the
// "Selected" display if it was showing them.
export function removeFromRound(state: PickState, removedId: string): PickState {
  return {
    queue: state.queue.filter((id) => id !== removedId),
    selected: state.selected === removedId ? null : state.selected,
  };
}

// Saved progress is stored in the database as text. These two functions turn
// the queue into text and back. Anything unreadable becomes an empty queue
// (the next pick then simply starts a fresh round).
export function queueToText(queue: readonly string[]): string {
  return JSON.stringify(queue);
}

export function queueFromText(text: string | null | undefined): string[] {
  try {
    const parsed: unknown = JSON.parse(text ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
}
