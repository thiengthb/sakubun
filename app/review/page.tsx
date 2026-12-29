import { QuickReviewView } from '@/components/features/review/quick-review-view';
import { answerCardAction } from '@/app/review/actions';
import { getQuickReview } from '@/lib/app/quick-review';
import { getUserDb } from '@/lib/auth/current-user';
import { getSettings } from '@/lib/library/practice';
import { furiganaInApp } from '@/lib/settings/schema';

export const dynamic = 'force-dynamic';

export default async function ReviewPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>;
}) {
  const q = await searchParams;
  const db = await getUserDb();
  const [review, settings] = await Promise.all([getQuickReview(db), getSettings(db)]);
  return (
    <QuickReviewView
      look={(q.mau ?? 'a') as 'a'}
      demo={{ index: Number(q.the ?? 0), open: q.mo === '1' }}
      initial={review}
      answer={answerCardAction}
      showFurigana={furiganaInApp(settings.furiganaMode)}
      tts={{ voiceSpeaker: settings.voiceSpeaker, speechRate: settings.speechRate }}
    />
  );
}
