import Image from "next/image";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import type { Article } from "@/types/news";

type ArticlesCardProps = {
  articles: Article[];
};

const ArticleCard = ({ articles }: ArticlesCardProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Articles ({articles.length})</CardTitle>
      </CardHeader>

      <CardContent>
        <div className="space-y-3 max-h-96 overflow-auto">
          {articles.length === 0 && (
            <p className="text-sm text-gray-500">No articles found yet</p>
          )}

          {articles.map((article, i) => (
            <div key={i} className="border p-3 rounded flex gap-3">
              {article.imageUrl && (
                <Image
                  src={article.imageUrl}
                  alt={article.title}
                  width={80}
                  height={80}
                  unoptimized
                  className="w-20 h-20 object-cover rounded shrink-0"
                />
              )}

              <div className="flex-1 min-w-0">
                <h4 className="font-medium text-sm">{article.title}</h4>

                <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                  {article.summary}
                </p>

                {article.source && (
                  <span className="text-xs text-gray-500 mt-1 inline-block">
                    {article.source}
                  </span>
                )}

                {/^https?:\/\//i.test(article.link) && (
                  <a
                    href={article.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-blue-600 hover:underline mt-1 block"
                  >
                    Read more →
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default ArticleCard;
