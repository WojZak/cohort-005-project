import { useEffect } from "react";
import { Link, useFetcher, useNavigate } from "react-router";
import { CheckCircle2, ChevronRight } from "lucide-react";
import { Button } from "~/components/ui/button";
import { LessonProgressStatus } from "~/db/schema";

/**
 * Marks the lesson complete and moves on to the next one, or says the lesson
 * is complete and links to the next one.
 */
export function LessonCompletion({
  courseSlug,
  lessonId,
  lessonStatus,
  nextLesson,
}: {
  courseSlug: string;
  lessonId: number;
  lessonStatus: string | null;
  nextLesson: { id: number; title: string } | null;
}) {
  const fetcher = useFetcher({ key: `mark-complete-${lessonId}` });
  const navigate = useNavigate();

  const isMarking =
    fetcher.state !== "idle" &&
    fetcher.formData?.get("intent") === "mark-complete";

  const justCompleted = fetcher.data?.success;

  const isCompleted =
    lessonStatus === LessonProgressStatus.Completed || justCompleted;

  // Navigate to next lesson after marking complete
  useEffect(() => {
    if (justCompleted && nextLesson) {
      navigate(`/courses/${courseSlug}/lessons/${nextLesson.id}`);
    }
  }, [justCompleted, nextLesson, courseSlug, navigate]);

  if (isCompleted) {
    return <LessonCompleted courseSlug={courseSlug} nextLesson={nextLesson} />;
  }

  return (
    <div className="mb-8">
      <fetcher.Form method="post">
        <input type="hidden" name="intent" value="mark-complete" />
        <MarkCompleteButton nextLesson={nextLesson} isMarking={isMarking} />
      </fetcher.Form>
    </div>
  );
}

function LessonCompleted({
  courseSlug,
  nextLesson,
}: {
  courseSlug: string;
  nextLesson: { id: number; title: string } | null;
}) {
  return (
    <div className="mb-8">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 text-green-600">
          <CheckCircle2 className="size-5" />
          <span className="font-medium">Lesson completed</span>
        </div>
        {nextLesson && (
          <Link to={`/courses/${courseSlug}/lessons/${nextLesson.id}`}>
            <Button variant="outline" size="sm">
              Up next: {nextLesson.title}
              <ChevronRight className="ml-1 size-4" />
            </Button>
          </Link>
        )}
      </div>
    </div>
  );
}

function MarkCompleteButton({
  nextLesson,
  isMarking,
}: {
  nextLesson: { id: number; title: string } | null;
  isMarking: boolean;
}) {
  return nextLesson ? (
    <Button disabled={isMarking}>
      {isMarking ? (
        "Completing..."
      ) : (
        <>
          Up next: {nextLesson.title}
          <ChevronRight className="ml-1 size-4" />
        </>
      )}
    </Button>
  ) : (
    <Button disabled={isMarking}>
      <CheckCircle2 className="mr-2 size-4" />
      {isMarking ? "Marking..." : "Mark as Complete"}
    </Button>
  );
}
