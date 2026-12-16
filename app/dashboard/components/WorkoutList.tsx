'use client';

import { useEffect, useRef, useState } from 'react';
import WorkoutCard from './WorkoutCard';
import { deleteWorkout } from '@/lib/supabase/workouts';
import { Workout } from '@/app/types/workout';

export default function WorkoutList({
  initialWorkouts,
  fitAvailableSpace = false,
}: {
  initialWorkouts: Workout[];
  fitAvailableSpace?: boolean;
}) {
  const [workouts, setWorkouts] = useState<Workout[]>(initialWorkouts);
  const [visibleCount, setVisibleCount] = useState(initialWorkouts.length);
  const listRef = useRef<HTMLDivElement>(null);
  const cardHeightRef = useRef(0);

  useEffect(() => {
    if (!fitAvailableSpace) {
      return;
    }

    const list = listRef.current;
    const cards = list?.firstElementChild;

    if (!list || !cards) {
      setVisibleCount(0);
      return;
    }

    const updateVisibleCount = () => {
      const firstCard = cards.firstElementChild;
      const measuredHeight = firstCard?.getBoundingClientRect().height ?? 0;
      if (measuredHeight > 0) {
        cardHeightRef.current = measuredHeight;
      }

      const cardHeight = cardHeightRef.current;
      if (cardHeight <= 0) {
        setVisibleCount(0);
        return;
      }

      const gap = Number.parseFloat(window.getComputedStyle(cards).rowGap) || 0;
      const availableHeight = list.clientHeight;
      const count = Math.floor(
        (availableHeight + gap) / (cardHeight + gap),
      );
      setVisibleCount(Math.min(count, workouts.length));
    };

    const observer = new ResizeObserver(updateVisibleCount);
    observer.observe(list);
    if (cards.firstElementChild) {
      observer.observe(cards.firstElementChild);
    }
    updateVisibleCount();

    return () => observer.disconnect();
  }, [fitAvailableSpace, workouts]);

  const handleDelete = async (workoutId: string) => {
    setWorkouts((prev) => prev.filter((workouts) => workouts.id !== workoutId));

    await deleteWorkout(workoutId);
  };

  if (!workouts || workouts.length === 0) {
    return (
      <p className="text-secondary text-sm mt-2">No workouts done, yet.</p>
    );
  }

  return (
    <div
      ref={fitAvailableSpace ? listRef : undefined}
      className={
        fitAvailableSpace
          ? 'mt-2 min-h-0 flex-1 overflow-hidden'
          : 'mt-2 flex flex-col gap-3'
      }
    >
      <div className="flex flex-col gap-3">
        {workouts
          .slice(0, fitAvailableSpace ? visibleCount : undefined)
          .map((workout) => (
            <WorkoutCard
              key={workout.id}
              id={workout.id}
              started_at={workout.started_at}
              name={workout.name}
              completed_at={workout.completed_at}
              onDelete={() => handleDelete(workout.id)}
            />
          ))}
      </div>
    </div>
  );
}
