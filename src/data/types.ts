export type Post = {
  id: string;
  author: string;
  handle: string;
  body: string;
  imageUrl?: string;
  createdAt: string; // ISO
  likes: number;
  comments: number;
  likedByMe: boolean;
};

export type Article = {
  id: string;
  title: string;
  summary: string;
  body: string;
  category: "Tech" | "Business" | "Sports" | "World";
  source: string;
  imageUrl: string;
  publishedAt: string; // ISO
  readMinutes: number;
};
