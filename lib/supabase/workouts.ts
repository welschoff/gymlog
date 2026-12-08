'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { SelectedExercise } from '@/app/log/components/ExercisePicker';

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
    console.error('Fehler beim Laden der Workouts:', error);
    return [];
  }

  return workouts || [];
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
    return [];
  }

  return workouts || [];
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

  const { data: exercises } = await supabase
    .from('exercises')
    .select('id, name');

  return exercises;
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

    const setsToInsert = exercises.flatMap((exercise) =>
      exercise.sets.map((set, index) => {
        const parsedWeight = parseFloat(set.kg.replace(',', '.'));
        const parsedReps = parseInt(set.reps, 10);

        return {
          workout_id: workout.id,
          exercise_id: exercise.id,
          weight: isNaN(parsedWeight) ? 0 : parsedWeight,
          reps: isNaN(parsedReps) ? 0 : parsedReps,
          set_order: index + 1,
          is_completed: set.kg !== '' && set.reps !== '',
        };
      }),
    );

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
