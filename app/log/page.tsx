import {
  getExercises,
  getWorkoutForRestart,
} from '@/lib/supabase/workouts';
import ExercisePicker from './components/ExercisePicker';

type LogPageProps = {
  searchParams: Promise<{
    restartWorkoutId?: string | string[];
  }>;
};

export default async function LogPage({ searchParams }: LogPageProps) {
  const params = await searchParams;
  const restartWorkoutId =
    typeof params.restartWorkoutId === 'string'
      ? params.restartWorkoutId
      : null;
  const exercises = await getExercises();
  const restartWorkout = restartWorkoutId
    ? await getWorkoutForRestart(restartWorkoutId)
    : null;

  return (
    <div>
      {restartWorkoutId && !restartWorkout && (
        <p role="alert" className="p-4 text-sm text-red-400">
          Workout konnte nicht gefunden werden.
        </p>
      )}
      <ExercisePicker
        exercises={exercises ?? []}
        initialWorkout={restartWorkout}
      />
    </div>
  );
}
