export interface Profile {
  id: string;
  email: string | null;
  credits: number;
  created_at: string;
}

export interface Task {
  id: number;
  title: string;
  content: string;
  answer_key: string;
  max_points: number;
  created_at: string;
}

export interface Check {
  id: string;
  user_id: string;
  task_id: number;
  answer: string;
  score: number | null;
  max_score: number | null;
  feedback: string;
  created_at: string;
  tasks?: Pick<Task, "title" | "max_points">;
}
