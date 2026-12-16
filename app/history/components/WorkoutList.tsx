'use client';

import { useState } from 'react';
import { Workout } from '@/app/types/workout';
import { deleteWorkout } from '@/lib/supabase/workouts';
import WorkoutCard from './WorkoutCard';

export default function WorkoutList({
  initialWorkouts,
}: {
  initialWorkouts: Workout[];
}) {
  const [workouts, setWorkouts] = useState<Workout[]>(initialWorkouts);

  const handleDelete = async (workoutId: string) => {
    setWorkouts((prev) => prev.filter((workout) => workout.id !== workoutId));

    await deleteWorkout(workoutId);
  };

  if (workouts.length === 0) {
    return (
      <p className="text-secondary text-sm mt-2">No workouts done, yet.</p>
    );
  }

  return (
    <div className="flex flex-col gap-3 mt-2">
      {workouts.map((workout) => (
        <WorkoutCard
          key={workout.id}
          {...workout}
          onDelete={() => handleDelete(workout.id)}
        />
      ))}
    </div>
  );
}
