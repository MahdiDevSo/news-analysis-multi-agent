import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import type { Post } from "@/types/news";

type PostsCardProps = {
  posts: Post[];
};

const PostsCard = ({ posts }: PostsCardProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Posts ({posts.length})</CardTitle>
      </CardHeader>

      <CardContent>
        <div className="space-y-4 max-h-96 overflow-auto">
          {posts.length === 0 && (
            <p className="text-sm text-gray-500">No posts created yet</p>
          )}

          {posts.map((post, i) => (
            <div key={i} className="border p-3 rounded">
              <span
                className={`text-xs px-2 py-1 rounded ${
                  post.type === "youtube"
                    ? "bg-red-100 text-red-700"
                    : post.type === "linkedin"
                      ? "bg-blue-100 text-blue-700"
                      : "bg-gray-100 text-gray-700"
                }`}
              >
                {post.type === "twitter"
                  ? "Twitter / X"
                  : post.type === "linkedin"
                    ? "LinkedIn"
                    : "YouTube"}
              </span>

              <p className="text-sm mt-2 whitespace-pre-wrap">{post.content}</p>

              <div className="flex flex-wrap gap-1 mt-2">
                {post.hashtags.map((tag, j) => (
                  <span key={j} className="text-xs text-gray-500">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default PostsCard;
