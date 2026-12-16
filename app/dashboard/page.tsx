import LastSevenDaysCard from './components/LastSevenDaysCard';
import WorkoutList from './components/WorkoutList'; // <--- Neu importieren
import { getWorkouts } from '@/lib/supabase/workouts';
import Link from 'next/link';

export default async function DashboardPage() {
  const recentWorkouts = await getWorkouts(10);

  return (
    <div className="flex h-dvh flex-col overflow-hidden px-5 pt-5 pb-20">
      <h1 className="mb-5 shrink-0 text-5xl font-black font-header">
        YOUR
        <br />
        DASHBOARD
      </h1>
      <div className="flex min-h-0 flex-1 flex-col gap-5">
        <div className="shrink-0">
          <LastSevenDaysCard />
        </div>
        <Link
          href="/log"
          className="w-full shrink-0 rounded-2xl bg-highlight p-5 text-center font-extrabold text-black"
        >
          + START WORKOUT
        </Link>
        <div className="flex min-h-0 flex-1 flex-col">
          <span className="text-secondary text-xs">Recent Workouts</span>
          <WorkoutList
            initialWorkouts={recentWorkouts || []}
            fitAvailableSpace
          />
        </div>
      </div>
    </div>
  );
}
