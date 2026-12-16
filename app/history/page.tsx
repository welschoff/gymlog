import { getWorkouts } from '@/lib/supabase/workouts';
import WorkoutList from './components/WorkoutList';

export default async function HistoryPage() {
  const workouts = await getWorkouts();

  return (
    <div className="h-dvh overflow-y-auto overscroll-contain p-5 pb-24">
      <h1 className="text-5xl font-black font-header mb-5">WORKOUT HISTORY</h1>
      <WorkoutList initialWorkouts={workouts} />
    </div>
  );
}
