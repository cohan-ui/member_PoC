import type { Article } from "../data/types";
import { Sheet } from "./Sheet";

export function ArticleImage({ article }: { article: Article }) {
  // Photos live in public/articles/. Until they are supplied a neutral block is shown.
  return (
    <div className="article-img">
      {article.image_file && <img src={`articles/${article.image_file}`} alt="" loading="lazy" onError={(e) => (e.currentTarget.style.display = "none")} />}
    </div>
  );
}

export function ArticleSheet({ article, onClose }: { article: Article | null; onClose(): void }) {
  return (
    <Sheet open={!!article} onClose={onClose} label={article?.title ?? "Article"}>
      {article && (
        <article className="article">
          <h2>{article.title}</h2>
          <div className="article__meta">
            <span className="pill">{article.read_minutes} minutes read</span>
            <span>{article.published_date.slice(0, 10).split("-").reverse().join(".")}</span>
          </div>
          <ArticleImage article={article} />
          <p>{article.summary}</p>
          <p className="muted">Full article text will be added with the content for this screen.</p>
        </article>
      )}
    </Sheet>
  );
}
