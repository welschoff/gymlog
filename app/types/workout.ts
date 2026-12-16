export type Workout = {
  id: string;
  name: string;
  started_at: string;
  completed_at: string | null;
};

export type WorkoutRestartTemplate = {
  name: string;
  exercises: {
    id: string;
    name: string;
    setCount: number;
  }[];
};
