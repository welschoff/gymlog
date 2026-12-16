type ParsedWorkoutSet =
  | {
      weight: number;
      reps: number;
      isCompleted: boolean;
    }
  | {
      error: string;
    };

export function parseWorkoutSet(set: unknown): ParsedWorkoutSet {
  if (
    typeof set !== 'object' ||
    set === null ||
    !('kg' in set) ||
    !('reps' in set) ||
    typeof set.kg !== 'string' ||
    typeof set.reps !== 'string'
  ) {
    return { error: 'Set weight and reps must be text values.' };
  }

  const weightInput = set.kg.trim().replace(',', '.');
  const repsInput = set.reps.trim();
  const weightPattern = /^(?:\d+(?:\.\d*)?|\.\d+)$/;

  if (weightInput !== '' && !weightPattern.test(weightInput)) {
    return { error: 'Weight must be a non-negative number.' };
  }

  const weight = weightInput === '' ? null : Number(weightInput);
  if (weight !== null && !Number.isFinite(weight)) {
    return { error: 'Weight must be a non-negative number.' };
  }

  if (repsInput !== '' && !/^\d+$/.test(repsInput)) {
    return { error: 'Reps must be a positive whole number.' };
  }

  const reps = repsInput === '' ? null : Number(repsInput);
  if (reps !== null && (!Number.isSafeInteger(reps) || reps < 1)) {
    return { error: 'Reps must be a positive whole number.' };
  }

  return {
    weight: weight ?? 0,
    reps: reps ?? 0,
    isCompleted: weight !== null && reps !== null,
  };
}
