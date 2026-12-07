import { PersonAvatar } from "@/components/avatar/PersonAvatar";
import { formatMoment } from "@/lib/format";
import type { ReviewReply } from "../models/ReviewReply";
import { tripMonth } from "../models/reviewCategories";
import { StarRating } from "./StarRating";

type ReviewQuoteProps = {
  authorName: string;
  rating: number;
  comment: string | null;
  tripEndedOn: string;
  reply?: ReviewReply | null;
  /** Shown above the review (the car's name on the host's list). */
  context?: string | null;
};

/** One published review as lists show it: author, stars, month of the trip, comment, and the host's reply under it. */
export function ReviewQuote({ authorName, rating, comment, tripEndedOn, reply, context }: ReviewQuoteProps) {
  return (
    <article className="flex flex-col gap-3">
      {context && <p className="text-caption font-medium text-muted-foreground">{context}</p>}
      <div className="flex items-center gap-3">
        <PersonAvatar name={authorName} photoUrl={null} />
        <div className="flex flex-col">
          <span className="text-body-sm font-semibold">{authorName}</span>
          <span className="text-caption text-muted-foreground">Trip in {tripMonth(tripEndedOn)}</span>
        </div>
      </div>
      <StarRating value={rating} />
      {comment ? (
        <p className="text-body-sm whitespace-pre-line">{comment}</p>
      ) : (
        <p className="text-body-sm text-muted-foreground">Rated without a comment.</p>
      )}
      {reply && (
        <div className="ml-4 flex flex-col gap-1 border-l-2 border-border pl-4">
          <p className="text-caption font-semibold">
            Reply from {reply.authorName}{" "}
            <span className="font-normal text-muted-foreground">· {formatMoment(reply.repliedAt)}</span>
          </p>
          <p className="text-body-sm whitespace-pre-line text-muted-foreground">{reply.text}</p>
        </div>
      )}
    </article>
  );
}
