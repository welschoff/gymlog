'use client';

import { useState } from 'react';
import { ChevronDown, ChevronRight, Trash2 } from 'lucide-react';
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
    <div className="bg-card p-3 rounded ring ring-gray-800">
      <div className="flex justify-between items-start">
        <button
          type="button"
          onClick={toggleDetails}
          aria-expanded={isExpanded}
          aria-controls={`history-workout-details-${props.id}`}
          className="flex items-center gap-3 text-left"
        >
          {isExpanded ? (
            <ChevronDown size={18} aria-hidden="true" />
          ) : (
            <ChevronRight size={18} aria-hidden="true" />
          )}
          <span>
            <span className="block">{props.name}</span>
            <span className="text-secondary text-xs mt-1 block">
              {formattedDate}
            </span>
          </span>
        </button>
        <button
          type="button"
          onClick={props.onDelete}
          aria-label="Workout löschen"
          title="Workout löschen"
          className="text-secondary hover:text-red-400"
        >
          <Trash2 size={18} aria-hidden="true" />
        </button>
      </div>
      {isExpanded && (
        <div
          id={`history-workout-details-${props.id}`}
          className="mt-4 border-t border-gray-800 pt-3"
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
            <div className="flex flex-col gap-4">
              {exerciseGroups.map((exercise) => {
                const completedSets = exercise.sets.filter(
                  (set) => set.is_completed,
                ).length;

                return (
                  <div
                    key={exercise.exerciseId}
                    className="bg-[#18181b]/50 border border-zinc-800/80 rounded-2xl p-4 sm:p-5 flex flex-col gap-4 w-full box-border overflow-hidden"
                  >
                    <div>
                      <h2 className="text-xl font-black uppercase tracking-wide text-white">
                        {exercise.name ?? 'Übung nicht verfügbar'}
                      </h2>
                      <span className="text-xs text-zinc-500 font-medium">
                        {completedSets}/{exercise.sets.length} sets
                      </span>
                    </div>

                    <div className="grid grid-cols-[2.5rem_1fr_1fr] sm:grid-cols-[3rem_1fr_1fr] gap-2 sm:gap-3 text-[10px] font-bold text-zinc-500 uppercase tracking-widest px-1">
                      <div className="text-center">Set</div>
                      <div className="text-center">KG</div>
                      <div className="text-center">Reps</div>
                    </div>

                    <div className="flex flex-col gap-3">
                      {exercise.sets.map((set) => (
                        <div
                          key={set.id}
                          className="grid grid-cols-[2.5rem_1fr_1fr] sm:grid-cols-[3rem_1fr_1fr] gap-2 sm:gap-3 items-center"
                        >
                          <div className="flex justify-center">
                            <span className="w-7 h-7 flex items-center justify-center rounded-full border border-zinc-800 text-xs text-zinc-400 font-bold">
                              {set.set_order}
                            </span>
                          </div>
                          <div className="w-full min-w-0 bg-zinc-900/40 border border-zinc-800 rounded-xl py-2 px-1 sm:px-3 text-center text-sm font-semibold text-white">
                            {set.is_completed ? set.weight : '—'}
                          </div>
                          <div className="w-full min-w-0 bg-zinc-900/40 border border-zinc-800 rounded-xl py-2 px-1 sm:px-3 text-center text-sm font-semibold text-white">
                            {set.is_completed ? set.reps : '—'}
                          </div>
                        </div>
                      ))}
                    </div>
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
