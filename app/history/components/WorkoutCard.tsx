'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronDown, ChevronRight, RotateCcw, Trash2 } from 'lucide-react';
import { Workout } from '@/app/types/workout';
import { getWorkoutDetails } from '@/lib/supabase/workouts';

type WorkoutCardProps = Workout & {
  onDelete: () => void;
};

type WorkoutSetDetails = Awaited<ReturnType<typeof getWorkoutDetails>>[number];

export default function WorkoutCard(props: WorkoutCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [details, setDetails] = useState<WorkoutSetDetails[] | null>(null);
  const [loadError, setLoadError] = useState(false);

  const formattedDate = new Date(props.started_at).toLocaleDateString('de-DE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const loadDetails = async () => {
    setIsLoading(true);
    setLoadError(false);

    try {
      setDetails(await getWorkoutDetails(props.id));
    } catch (error) {
      console.error('Failed to load workout details:', error);
      setLoadError(true);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleDetails = () => {
    if (isExpanded) {
      setIsExpanded(false);
      return;
    }

    setIsExpanded(true);
    if (details === null && !isLoading) {
      void loadDetails();
    }
  };

  const exerciseGroups = (details ?? []).reduce<
    {
      exerciseId: string;
      name: string | null;
      sets: WorkoutSetDetails[];
    }[]
  >((groups, set) => {
    let group = groups.find(
      (exercise) => exercise.exerciseId === set.exerciseId,
    );

    if (!group) {
      group = {
        exerciseId: set.exerciseId,
        name: set.exerciseName,
        sets: [],
      };
      groups.push(group);
    }

    group.sets.push(set);
    return groups;
  }, []);

  return (
    <div className="bg-card rounded-2xl overflow-hidden">
      <div className="flex justify-between items-center px-4 py-4">
        <button
          type="button"
          onClick={toggleDetails}
          aria-expanded={isExpanded}
          aria-controls={`history-workout-details-${props.id}`}
          className="min-w-0 flex-1 text-left"
        >
          <span className="block text-base font-bold text-white">
            {props.name}
          </span>
          <span className="mt-1 block text-xs text-zinc-500">
            {formattedDate}
          </span>
        </button>

        <div className="ml-3 flex items-center gap-2 sm:gap-3">
          <Link
            href={`/log?restartWorkoutId=${encodeURIComponent(props.id)}`}
            aria-label="Workout neu starten"
            title="Workout neu starten"
            className="flex h-8 w-8 items-center justify-center text-zinc-500 hover:text-lime-400"
          >
            <RotateCcw size={17} aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={props.onDelete}
            aria-label="Workout löschen"
            title="Workout löschen"
            className="flex h-8 w-8 items-center justify-center text-zinc-500 hover:text-red-400"
          >
            <Trash2 size={17} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={toggleDetails}
            aria-label={isExpanded ? 'Workout einklappen' : 'Workout anzeigen'}
            aria-expanded={isExpanded}
            className="flex h-8 w-6 items-center justify-center text-zinc-500"
          >
            {isExpanded ? (
              <ChevronDown size={18} aria-hidden="true" />
            ) : (
              <ChevronRight size={18} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
      {isExpanded && (
        <div
          id={`history-workout-details-${props.id}`}
          className="border-t border-zinc-800 px-4 pt-4 pb-4"
        >
          {isLoading ? (
            <p className="text-secondary text-sm">Übungen werden geladen …</p>
          ) : loadError ? (
            <div className="flex items-center justify-between gap-3">
              <p className="text-secondary text-sm">
                Übungen konnten nicht geladen werden.
              </p>
              <button type="button" onClick={() => void loadDetails()}>
                Erneut versuchen
              </button>
            </div>
          ) : details?.length ? (
            <div className="flex flex-col gap-6">
              {exerciseGroups.map((exercise) => {
                return (
                  <div
                    key={exercise.exerciseId}
                    className="flex flex-col gap-2"
                  >
                    <div className="pb-1">
                      <span className="font-bold uppercase tracking-wider text-zinc-400 text-xs">
                        {exercise.name ?? 'Übung nicht verfügbar'}
                      </span>
                    </div>

                    {exercise.sets.map((set) => (
                      <div
                        key={set.id}
                        className="grid grid-cols-[1.75rem_1fr_auto] items-center gap-2"
                      >
                        <span className="text-xs text-zinc-600 font-bold">
                          {set.set_order}
                        </span>
                        <span className="text-sm text-zinc-400">
                          {set.is_completed ? set.weight : '—'} kg
                          <span className="mx-2">×</span>
                          {set.is_completed ? set.reps : '—'} reps
                        </span>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-secondary text-sm">
              Keine Übungen für dieses Workout gespeichert.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
