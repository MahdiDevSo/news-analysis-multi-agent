export type Article = {
  title: string;
  link: string;
  summary?: string;
  source?: string;
  imageUrl?: string;
};

export type Sentiment = {
  sentiment: "positive" | "negative" | "neutral";
  score: number;
  reasoning: string;
};

export type Post = {
  type: "twitter" | "linkedin" | "youtube";
  content: string;
  hashtags: string[];
};

export type Poster = {
  url: string;
  prompt: string;
};

export type JobStatus = "running" | "success" | "failed";

export type WorkflowState = {
  articles?: Article[];
  sentiments?: Sentiment[];
  posts?: Post[];
  posters?: Poster[];
  approved?: boolean;
  moderatorNotes?: string;
};

export type WorkflowResult = {
  runId: string;
  input: string;
  status: JobStatus;
  progress: Record<string, string>;
  state: WorkflowState;
  error?: string;
};
