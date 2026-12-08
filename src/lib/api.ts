import { mockArticles, mockPosts } from "@/data/mock";
import type { Article, Post } from "@/data/types";
import { supabase } from "./supabase";

const simulateError = process.env.EXPO_PUBLIC_SIMULATE_ERROR === "1";
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function sample<T>(data: T): Promise<T> {
  await wait(500);
  if (simulateError) throw new Error("Could not reach the server.");
  return structuredClone(data);
}

export async function getPosts(): Promise<Post[]> {
  if (!supabase) return sample(mockPosts);
  const { data, error } = await supabase
    .from("posts_with_counts")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) throw new Error(error.message);
  return (data ?? []).map((r) => ({
    id: r.id,
    author: r.author_name,
    handle: r.author_handle,
    body: r.body,
    imageUrl: r.image_path
      ? supabase!.storage.from('post-images').getPublicUrl(r.image_path).data.publicUrl
      : undefined,
    createdAt: r.created_at,
    likes: r.like_count,
    comments: r.comment_count,
    likedByMe: r.liked_by_me ?? false,
  }));
}

export async function setLiked(postId: string, liked: boolean): Promise<void> {
  if (!supabase) {
    await wait(250);
    if (simulateError) throw new Error("Like failed.");
    return;
  }
  const { error } = await supabase.rpc("set_like", {
    p_post_id: postId,
    p_liked: liked,
  });
  if (error) throw new Error(error.message);
}

export async function getArticles(): Promise<Article[]> {
  if (!supabase) return sample(mockArticles);
  const { data, error } = await supabase
    .from("articles")
    .select("*")
    .order("published_at", { ascending: false })
    .limit(50);
  if (error) throw new Error(error.message);
  return (data ?? []).map(toArticle);
}

export async function getArticle(id: string): Promise<Article | null> {
  if (!supabase) {
    const all = await sample(mockArticles);
    return all.find((a) => a.id === id) ?? null;
  }
  const { data, error } = await supabase
    .from("articles")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data ? toArticle(data) : null;
}

function toArticle(r: Record<string, any>): Article {
  return {
    id: r.id,
    title: r.title,
    summary: r.summary,
    body: r.body,
    category: r.category,
    source: r.source,
    imageUrl: r.image_url,
    publishedAt: r.published_at,
    readMinutes: r.read_minutes,
  };
}
