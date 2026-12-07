import { Badge } from "@/components/ui/badge";
import { formatMoment } from "@/lib/format";
import type { ReviewReply } from "../models/ReviewReply";
import { starWords } from "../models/reviewCategories";
import { StarRating } from "./StarRating";

type ReviewDetailsProps = {
  title: string;
  rating: number;
  categories: { label: string; value: number }[];
  comment: string | null;
  writtenAt: string;
  removed: boolean;
  reply?: ReviewReply | null;
};

/** A review on the trip page, with its category stars (only the two sides of the trip see those). */
export function ReviewDetails({ title, rating, categories, comment, writtenAt, removed, reply }: ReviewDetailsProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-label font-semibold">{title}</h3>
        {removed && <Badge variant="destructive-soft">Removed by our team</Badge>}
      </div>
      <div className="flex items-center gap-2">
        <StarRating value={rating} />
        <span className="text-body-sm text-muted-foreground">{starWords[rating]}</span>
      </div>
      <dl className="grid gap-x-6 gap-y-1.5 text-body-sm sm:grid-cols-2">
        {categories.map((category) => (
          <div key={category.label} className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">{category.label}</dt>
            <dd>
              <StarRating value={category.value} />
            </dd>
          </div>
        ))}
      </dl>
      {comment && <p className="text-body-sm whitespace-pre-line">{comment}</p>}
      <p className="text-caption text-muted-foreground">Written {formatMoment(writtenAt)}</p>
      {reply && (
        <div className="ml-4 flex flex-col gap-1 border-l-2 border-border pl-4">
          <p className="text-caption font-semibold">
            Reply from {reply.authorName}{" "}
            <span className="font-normal text-muted-foreground">· {formatMoment(reply.repliedAt)}</span>
          </p>
          <p className="text-body-sm whitespace-pre-line text-muted-foreground">{reply.text}</p>
        </div>
      )}
    </div>
  );
}
