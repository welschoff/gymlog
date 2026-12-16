'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import type { SelectedExercise } from '@/app/types/exercise';
import type { WorkoutRestartTemplate } from '@/app/types/workout';
import { parseWorkoutSet } from '@/lib/workout-validation';

export async function getUser() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  return user;
}

export async function getLastSevenDaysWorkouts() {
  const user = await getUser();
  const supabase = await createClient();

  const startDate = new Date();
  startDate.setDate(startDate.getDate() - 6);
  startDate.setHours(0, 0, 0, 0);

  const { data: workouts, error } = await supabase
    .from('workouts')
    .select('id, completed_at')
    .eq('user_id', user.id)
    .gte('completed_at', startDate.toISOString());

  if (error) {
    console.error('Fehler beim Laden der Workouts der letzten 7 Tage:', error);
    throw new Error('Failed to load recent workouts.');
  }

  return workouts ?? [];
}

export async function getWorkouts(limit?: number) {
  const user = await getUser();
  const supabase = await createClient();

  let query = supabase
    .from('workouts')
    .select('id, name, started_at, completed_at')
    .eq('user_id', user.id)
    .order('started_at', { ascending: false });

  if (limit !== undefined) {
    query = query.limit(limit);
  }

  const { data: workouts, error } = await query;

  if (error) {
    console.error('Fehler beim Laden der Workouts:', error);
    throw new Error('Failed to load workouts.');
  }

  return workouts ?? [];
}

export async function getWorkoutDetails(workoutId: string) {
  const user = await getUser();
  const supabase = await createClient();

  const { data: workout, error } = await supabase
    .from('workouts')
    .select(
      'workout_sets(id, exercise_id, weight, reps, set_order, is_completed)',
    )
    .eq('id', workoutId)
    .eq('user_id', user.id)
    .order('set_order', {
      referencedTable: 'workout_sets',
      ascending: true,
    })
    .maybeSingle();

  if (error) {
    console.error('Fehler beim Laden der Workout-Details:', error);
    throw new Error('Failed to load workout details.');
  }

  const workoutSets = workout?.workout_sets ?? [];
  if (workoutSets.length === 0) {
    return [];
  }

  const exerciseIds = [...new Set(workoutSets.map((set) => set.exercise_id))];
  const { data: exercises, error: exercisesError } = await supabase
    .from('exercises')
    .select('id, name')
    .in('id', exerciseIds);

  if (exercisesError) {
    console.error('Fehler beim Laden der Übungen:', exercisesError);
    throw new Error('Failed to load workout exercises.');
  }

  const exerciseNames = new Map(
    exercises.map((exercise) => [exercise.id, exercise.name]),
  );

  return workoutSets.map((set) => ({
    id: set.id,
    exerciseId: set.exercise_id,
    weight: set.weight,
    reps: set.reps,
    set_order: set.set_order,
    is_completed: set.is_completed,
    exerciseName: exerciseNames.get(set.exercise_id) ?? null,
  }));
}

export async function getWorkoutForRestart(
  workoutId: string,
): Promise<WorkoutRestartTemplate | null> {
  const user = await getUser();
  const supabase = await createClient();

  const { data: workout, error } = await supabase
    .from('workouts')
    .select('name, workout_sets(exercise_id, set_order)')
    .eq('id', workoutId)
    .eq('user_id', user.id)
    .order('set_order', {
      referencedTable: 'workout_sets',
      ascending: true,
    })
    .maybeSingle();

  if (error) {
    console.error('Fehler beim Laden der Workout-Vorlage:', error);
    throw new Error('Failed to load workout restart template.');
  }

  if (!workout) {
    return null;
  }

  const workoutSets = workout.workout_sets ?? [];
  if (workoutSets.length === 0) {
    return { name: workout.name, exercises: [] };
  }

  const exerciseIds = [...new Set(workoutSets.map((set) => set.exercise_id))];
  const { data: exercises, error: exercisesError } = await supabase
    .from('exercises')
    .select('id, name')
    .in('id', exerciseIds);

  if (exercisesError) {
    console.error('Fehler beim Laden der Übungen:', exercisesError);
    throw new Error('Failed to load workout restart exercises.');
  }

  const exerciseNames = new Map(
    exercises.map((exercise) => [exercise.id, exercise.name]),
  );
  const groupedExercises = new Map<
    string,
    WorkoutRestartTemplate['exercises'][number]
  >();

  for (const set of workoutSets) {
    let exercise = groupedExercises.get(set.exercise_id);

    if (!exercise) {
      exercise = {
        id: set.exercise_id,
        name: exerciseNames.get(set.exercise_id) ?? 'Übung nicht verfügbar',
        setCount: 0,
      };
      groupedExercises.set(set.exercise_id, exercise);
    }

    exercise.setCount += 1;
  }

  return {
    name: workout.name,
    exercises: [...groupedExercises.values()],
  };
}

export async function deleteWorkout(workoutId: string) {
  const user = await getUser();
  const supabase = await createClient();

  const { error } = await supabase
    .from('workouts')
    .delete()
    .eq('id', workoutId)
    .eq('user_id', user.id);

  if (error) {
    console.log('Fehler beim Löschen des Workouts:', error.message);
    return { success: false, error: error.message };
  }

  revalidatePath('/dashboard');

  return { success: true };
}

export async function getExercises() {
  const supabase = await createClient();

  const { data: exercises, error } = await supabase
    .from('exercises')
    .select('id, name');

  if (error) {
    console.error('Fehler beim Laden der Übungen:', error);
    throw new Error('Failed to load exercises.');
  }

  return exercises ?? [];
}

export async function saveWorkout(
  workoutName: string,
  exercises: SelectedExercise[],
) {
  const user = await getUser();
  const supabase = await createClient();

  if (!workoutName.trim()) {
    return { success: false, error: 'Workout name is required.' };
  }

  if (exercises.length === 0) {
    return { success: false, error: 'At least one exercise is required.' };
  }

  const validatedSets: {
    exerciseId: string;
    weight: number;
    reps: number;
    setOrder: number;
    isCompleted: boolean;
  }[] = [];

  for (const exercise of exercises) {
    if (
      !exercise ||
      typeof exercise.id !== 'string' ||
      !Array.isArray(exercise.sets)
    ) {
      return { success: false, error: 'Invalid exercise data.' };
    }

    for (const [index, set] of exercise.sets.entries()) {
      const parsedSet = parseWorkoutSet(set);
      if ('error' in parsedSet) {
        return { success: false, error: parsedSet.error };
      }

      validatedSets.push({
        exerciseId: exercise.id,
        weight: parsedSet.weight,
        reps: parsedSet.reps,
        setOrder: index + 1,
        isCompleted: parsedSet.isCompleted,
      });
    }
  }

  try {
    const { data: workout, error: workoutError } = await supabase
      .from('workouts')
      .insert({
        user_id: user.id,
        name: workoutName.trim(),
        completed_at: new Date().toISOString(),
      })
      .select('id')
      .single();

    if (workoutError) throw workoutError;

    const setsToInsert = validatedSets.map((set) => ({
      workout_id: workout.id,
      exercise_id: set.exerciseId,
      weight: set.weight,
      reps: set.reps,
      set_order: set.setOrder,
      is_completed: set.isCompleted,
    }));

    if (setsToInsert.length > 0) {
      const { error: setsError } = await supabase
        .from('workout_sets')
        .insert(setsToInsert);

      if (setsError) throw setsError;
    }

    return { success: true, workoutId: workout.id };
  } catch (error) {
    console.error('Error saving workout to Supabase:', error);
    return { success: false, error: 'Failed to save workout.' };
  }
}
