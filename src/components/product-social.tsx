import { useEffect, useState } from "react";
import { Heart, MessageCircle, Send, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";

type Comment = {
  id: string;
  user_id: string;
  author_name: string;
  content: string;
  created_at: string;
};

export function ProductSocial({ productId }: { productId: string }) {
  const { user } = useAuth();
  const [likes, setLikes] = useState(0);
  const [liked, setLiked] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);

  const load = async () => {
    const [{ data: ls }, { data: cs }] = await Promise.all([
      supabase.from("product_likes").select("user_id").eq("product_id", productId),
      supabase.from("product_comments").select("*").eq("product_id", productId).order("created_at", { ascending: true }),
    ]);
    setLikes(ls?.length ?? 0);
    setLiked(!!user && !!ls?.some((l: any) => l.user_id === user.id));
    setComments((cs as Comment[]) ?? []);
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [productId, user?.id]);

  const toggleLike = async () => {
    if (!user || busy) return;
    setBusy(true);
    if (liked) {
      await supabase.from("product_likes").delete().eq("product_id", productId).eq("user_id", user.id);
      setLiked(false); setLikes((n) => Math.max(0, n - 1));
    } else {
      const { error } = await supabase.from("product_likes").insert({ product_id: productId, user_id: user.id });
      if (!error) { setLiked(true); setLikes((n) => n + 1); }
    }
    setBusy(false);
  };

  const submit = async () => {
    if (!user || !text.trim()) return;
    const name = (user.user_metadata as any)?.full_name || user.email || "Student";
    const { data, error } = await supabase
      .from("product_comments")
      .insert({ product_id: productId, user_id: user.id, author_name: name, content: text.trim() })
      .select()
      .single();
    if (!error && data) {
      setComments((c) => [...c, data as Comment]);
      setText("");
    }
  };

  const remove = async (id: string) => {
    await supabase.from("product_comments").delete().eq("id", id);
    setComments((c) => c.filter((x) => x.id !== id));
  };

  return (
    <div className="border-t border-border px-4 pb-4 pt-3">
      <div className="flex items-center gap-4 text-xs">
        <button onClick={toggleLike} disabled={!user} className="inline-flex items-center gap-1.5 text-ink hover:opacity-80 disabled:opacity-50">
          <Heart className={`h-4 w-4 ${liked ? "fill-destructive text-destructive" : ""}`} />
          <span>{likes}</span>
        </button>
        <button onClick={() => setOpen((o) => !o)} className="inline-flex items-center gap-1.5 text-ink hover:opacity-80">
          <MessageCircle className="h-4 w-4" />
          <span>{comments.length}</span>
        </button>
      </div>

      {open && (
        <div className="mt-3 space-y-2">
          <div className="max-h-40 space-y-2 overflow-y-auto">
            {comments.length === 0 && <p className="text-xs text-muted-foreground">No comments yet.</p>}
            {comments.map((c) => (
              <div key={c.id} className="rounded-lg bg-muted px-3 py-2 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-medium text-ink">{c.author_name || "Student"}</p>
                  {user?.id === c.user_id && (
                    <button onClick={() => remove(c.id)} aria-label="Delete" className="text-muted-foreground hover:text-destructive">
                      <Trash2 className="h-3 w-3" />
                    </button>
                  )}
                </div>
                <p className="mt-0.5 text-muted-foreground whitespace-pre-wrap">{c.content}</p>
              </div>
            ))}
          </div>
          {user ? (
            <div className="flex items-center gap-2">
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") submit(); }}
                placeholder="Write a comment…"
                className="flex-1 rounded-full border border-border bg-background px-3 py-1.5 text-xs outline-none focus:border-ink/40"
              />
              <button onClick={submit} className="grid h-8 w-8 place-items-center rounded-full bg-primary text-primary-foreground hover:opacity-90" aria-label="Send">
                <Send className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">Sign in to comment.</p>
          )}
        </div>
      )}
    </div>
  );
}
