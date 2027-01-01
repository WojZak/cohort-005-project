import { useFetcher } from "react-router";
import { Clock } from "lucide-react";
import { CommentThread } from "~/components/comment-thread";
import { Button } from "~/components/ui/button";
import { Card, CardContent } from "~/components/ui/card";
import { YouTubePlayer } from "~/components/youtube-player";
import { formatDuration } from "~/lib/utils";
import type { LessonLoaderData } from "~/routes/courses.$slug.lessons.$lessonId";
import { BookmarkToggle } from "./bookmark-toggle";
import { CurriculumSidebar } from "./curriculum-sidebar";
import { GitHubIcon } from "./github-icon";
import { LessonBreadcrumb } from "./lesson-breadcrumb";
import { LessonCompletion } from "./lesson-completion";
import { LessonNote } from "./lesson-note";
import { LessonPager } from "./lesson-pager";
import { QuizSection } from "./quiz-section";
import { useAutoplay } from "./use-autoplay";

type FullLessonData = Extract<LessonLoaderData, { view: "full" }>;

export function FullLesson({ data }: { data: FullLessonData }) {
  const { course, curriculum, module: mod, lesson, enrolled } = data;

  return (
    <div className="flex">
      {/* Curriculum Sidebar */}
      <CurriculumSidebar
        course={course}
        curriculum={curriculum}
        currentLessonId={lesson.id}
        lessonProgressMap={data.lessonProgressMap}
        enrolled={enrolled}
      />

      <div className="flex-1 p-6 lg:p-8">
        <LessonBreadcrumb
          course={course}
          mod={mod}
          lessonTitle={lesson.title}
        />

        <div className="mx-auto max-w-4xl">
          <LessonHeader
            lesson={lesson}
            bookmarked={data.currentUserId ? data.bookmarked : null}
          />

          <LessonBody data={data} />

          <LessonFooter data={data} />
        </div>
      </div>
    </div>
  );
}

/** Marking the lesson complete, its discussion, and the prev/next links. */
function LessonFooter({ data }: { data: FullLessonData }) {
  const { course, lesson, enrolled, currentUserId, prevLesson, nextLesson } =
    data;

  return (
    <>
      {/* Mark Complete / Up Next */}
      {enrolled && currentUserId && (
        <LessonCompletion
          courseSlug={course.slug}
          lessonId={lesson.id}
          lessonStatus={data.lessonStatus}
          nextLesson={nextLesson}
        />
      )}

      {/* Questions & Discussion — confidential to people with access */}
      <CommentThread
        comments={data.comments}
        currentUserId={currentUserId}
        canModerate={data.canModerate}
        canPost
        instructorName={data.instructorName}
      />

      {/* Prev/Next Navigation */}
      <LessonPager
        course={course}
        prevLesson={prevLesson}
        nextLesson={nextLesson}
      />
    </>
  );
}

/**
 * The lesson's title, its Bookmark toggle, its duration and a link to its
 * code. `bookmarked` is null when nobody is signed in, which hides the toggle.
 */
function LessonHeader({
  lesson,
  bookmarked,
}: {
  lesson: FullLessonData["lesson"];
  bookmarked: boolean | null;
}) {
  return (
    <>
      {/* Lesson Title */}
      <div className="mb-2 flex items-start justify-between gap-3">
        <h1 className="text-3xl font-bold">{lesson.title}</h1>
        {bookmarked !== null && <BookmarkToggle bookmarked={bookmarked} />}
      </div>
      <div className="mb-6 flex items-center gap-3">
        {lesson.durationMinutes && (
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <Clock className="size-4" />
            {formatDuration(lesson.durationMinutes, true, false, false)}
          </div>
        )}
        {lesson.githubRepoUrl && (
          <a
            href={lesson.githubRepoUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button variant="outline" size="sm">
              <GitHubIcon className="mr-1.5 size-4" />
              Open Code
            </Button>
          </a>
        )}
      </div>
    </>
  );
}

/** The video, the Note, the written content and the quiz. */
function LessonBody({ data }: { data: FullLessonData }) {
  const { lesson, contentHtml, enrolled, currentUserId, quiz } = data;
  const [autoplay, toggleAutoplay] = useAutoplay();
  const quizFetcher = useFetcher({ key: `quiz-${lesson.id}` });

  const quizResult = quizFetcher.data?.quizResult ?? null;
  const isSubmittingQuiz = quizFetcher.state !== "idle";

  return (
    <>
      {/* YouTube Video */}
      {lesson.videoUrl && (
        <YouTubePlayer
          videoUrl={lesson.videoUrl}
          lessonId={lesson.id}
          title={lesson.title}
          startPosition={data.lastWatchPosition}
          durationMinutes={lesson.durationMinutes}
          watchProgress={data.watchProgress}
          trackingEnabled={enrolled && !!currentUserId}
          autoplay={autoplay}
          onToggleAutoplay={toggleAutoplay}
        />
      )}

      {/* Note — under the video, so the Student can write while they watch */}
      {currentUserId && <LessonNote note={data.note} />}

      <LessonContent contentHtml={contentHtml} hasVideo={!!lesson.videoUrl} />

      {/* Quiz Section */}
      {quiz && enrolled && currentUserId && (
        <QuizSection
          quiz={quiz}
          bestAttempt={data.bestAttempt}
          quizResult={quizResult}
          quizFetcher={quizFetcher}
          isSubmitting={isSubmittingQuiz}
        />
      )}
    </>
  );
}

function LessonContent({
  contentHtml,
  hasVideo,
}: {
  contentHtml: string | null;
  hasVideo: boolean;
}) {
  return (
    <>
      {/* Lesson Content */}
      {contentHtml && (
        <div
          className="prose prose-neutral dark:prose-invert mb-8 max-w-none"
          // oxlint-disable-next-line react/no-danger -- the instructor wrote this Markdown
          dangerouslySetInnerHTML={{ __html: contentHtml }}
        />
      )}

      {!contentHtml && !hasVideo && (
        <Card className="mb-8">
          <CardContent className="py-12 text-center text-muted-foreground">
            No content has been added to this lesson yet.
          </CardContent>
        </Card>
      )}
    </>
  );
}
