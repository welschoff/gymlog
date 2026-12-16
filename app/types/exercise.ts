export type Exercise = {
  id: string;
  name: string;
};

export type WorkoutSet = {
  id: string;
  kg: string;
  reps: string;
};

export type SelectedExercise = Exercise & {
  instanceId: string;
  sets: WorkoutSet[];
};
