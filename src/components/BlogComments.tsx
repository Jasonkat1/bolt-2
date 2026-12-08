import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { MessageCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

interface Comment {
  id: string;
  name: string;
  comment: string;
  created_at: string;
}

const commentSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(80, "Name is too long"),
  comment: z
    .string()
    .trim()
    .min(2, "Comment is too short")
    .max(2000, "Comment is too long (max 2000 characters)"),
});

export const BlogComments = ({ postSlug }: { postSlug: string }) => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [name, setName] = useState("");
  const [comment, setComment] = useState("");

  const loadComments = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("blog_comments")
      .select("id,name,comment,created_at")
      .eq("post_slug", postSlug)
      .order("created_at", { ascending: false });
    if (!error && data) setComments(data as Comment[]);
    setLoading(false);
  };

  useEffect(() => {
    loadComments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [postSlug]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = commentSchema.safeParse({ name, comment });
    if (!parsed.success) {
      const first = parsed.error.errors[0]?.message ?? "Invalid input";
      toast.error(first);
      return;
    }
    setSubmitting(true);
    const { error } = await supabase.from("blog_comments").insert({
      post_slug: postSlug,
      name: parsed.data.name,
      comment: parsed.data.comment,
    });
    setSubmitting(false);
    if (error) {
      toast.error("Could not post comment. Please try again.");
      return;
    }
    toast.success("Thanks! Your question has been submitted for moderation.");
    setName("");
    setComment("");
    loadComments();
  };

  return (
    <section className="pb-16">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl">
          <div className="flex items-center gap-2 mb-6">
            <MessageCircle className="w-5 h-5 text-primary" />
            <h2 className="font-display text-2xl">
              Research Questions & Comments
              {comments.length > 0 && (
                <span className="text-muted-foreground text-base ml-2">
                  ({comments.length})
                </span>
              )}
            </h2>
          </div>

          <form
            onSubmit={handleSubmit}
            className="bg-card border border-border rounded-xl p-6 mb-8 space-y-4"
          >
            <p className="text-sm text-muted-foreground">
              Have a research question or want to share findings? Post a comment below.
              Comments are reviewed before appearing.
            </p>
            <div className="space-y-2">
                <Label htmlFor="bc-name">Name *</Label>
                <Input
                  id="bc-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={80}
                  required
                  placeholder="Dr. Smith"
                />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bc-comment">Comment *</Label>
              <Textarea
                id="bc-comment"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                maxLength={2000}
                required
                rows={5}
                placeholder="Share your research question or insight..."
              />
              <p className="text-xs text-muted-foreground text-right">
                {comment.length}/2000
              </p>
            </div>
            <Button type="submit" disabled={submitting} className="w-full sm:w-auto">
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Posting...
                </>
              ) : (
                "Post Comment"
              )}
            </Button>
          </form>

          <div className="space-y-4">
            {loading ? (
              <div className="flex items-center justify-center py-8 text-muted-foreground">
                <Loader2 className="w-5 h-5 animate-spin mr-2" />
                Loading comments...
              </div>
            ) : comments.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                Be the first to leave a research question or comment.
              </p>
            ) : (
              comments.map((c) => (
                <article
                  key={c.id}
                  className="bg-card border border-border rounded-xl p-5"
                >
                  <div className="flex items-center justify-between mb-2 gap-4">
                    <h3 className="font-semibold text-foreground">{c.name}</h3>
                    <time className="text-xs text-muted-foreground">
                      {new Date(c.created_at).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                        timeZone: "America/New_York",
                      })}
                    </time>
                  </div>
                  <p className="text-muted-foreground whitespace-pre-wrap leading-relaxed">
                    {c.comment}
                  </p>
                </article>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
};