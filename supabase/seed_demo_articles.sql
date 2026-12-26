-- =====================================================================
-- Optional demo articles seed (15 published stories = 3 broadsheet pages)
-- Run in Supabase SQL Editor if you want demo articles stored in the DB.
--
-- To remove all demo articles later:
--   delete from public.articles where slug like 'demo-%';
-- =====================================================================

insert into public.articles (
  title, slug, category, subcategory, summary, content, image_url,
  featured, published, published_at, reading_minutes, tags
)
values
  (
    'Under the Floodlights: Why the Final Two Minutes Decide Everything',
    'demo-under-the-floodlights-fourth-quarter',
    'sports', 'NFL',
    'When the stadium drops its collective breath and the play clock winds below ten, football stops being a spreadsheet and becomes a test of memory, nerve, and quiet rehearsal.',
    '<p>Every coach talks about executing for sixty minutes, yet television audiences remember only the last hundred and twenty seconds. In those clipped moments before the two-minute warning, the game changes texture.</p><h2>The geometry of calm</h2><p>Watch a quarterback who has seen the blitz before: the shoulders stay level, the cadence slows by a fraction, and the check-down becomes a surgical choice rather than a panic button.</p><blockquote>Great late drives rarely rely on miracles. They rely on ordinary completions thrown at extraordinary heart rates.</blockquote>',
    '/images/work-sports.jpg', true, true, now() - interval '1 day', 4, array['NFL','analysis']
  ),
  (
    'The Quiet Return of Slow Cinema in an Age of Five-Second Hooks',
    'demo-quiet-return-of-slow-cinema',
    'entertainment', 'Movies',
    'Against every algorithmic instinct, directors are letting cameras linger on empty rooms, train windows, and pauses before a confession—and audiences are staying put.',
    '<p>For years, studios assumed viewers needed a cut every three seconds to stay in their seats. Yet the films drawing the loudest word-of-mouth this year share an opposite habit: patience.</p><p>Silence turns the audience into a collaborator.</p>',
    '/images/work-screen.jpg', true, true, now() - interval '2 days', 5, array['Movies','cinema']
  ),
  (
    'Inside the Towns That Rearrange Their Autumn Around Kickoff',
    'demo-sunday-rivals-college-football-towns',
    'sports', 'College Football',
    'Before sunrise on Saturday, folding tables appear along oak-lined avenues and an entire town remembers who it is when the marching band turns the corner.',
    '<p>Professional sports belong to cities; college football belongs to zip codes. What lingers long after the final score is rarely the statistic sheet—it is the multigenerational ritual of walking the same brick path every October.</p>',
    '/images/work-sports.jpg', false, true, now() - interval '3 days', 4, array['College Football']
  ),
  (
    'Why the Best Digital Stories Still Begin in a Paper Notebook',
    'demo-paper-notebooks-in-a-digital-newsroom',
    'culture', 'Art & Ideas',
    'Long before a headline is tested for search or framed for a card, a pencil line in the margin often finds the truest sentence first.',
    '<p>A blank screen invites perfectionism; a ruled page invites curiosity. Scribbling an overheard quote or a half-formed comparison slows thought down just enough for clarity to catch up.</p>',
    '/images/work-manuscript.jpg', false, true, now() - interval '4 days', 3, array['writing','craft']
  ),
  (
    'The Quiet Meetings Where Most Everyday Policy Actually Happens',
    'demo-local-budgets-big-consequences',
    'politics', 'Governance',
    'National debates fill prime-time panels, yet bus routes, streetlights, and public libraries are decided in half-empty rooms on weekday afternoons.',
    '<p>Democracy looks dramatic on television and ordinary in person. Spend an hour inside a municipal planning session and you see how abstract slogans meet drainage maps, repair schedules, and tight budgets.</p>',
    '/images/desk-alt.jpg', false, true, now() - interval '5 days', 5, array['Governance','policy']
  ),
  (
    'In Praise of Stopping One Paragraph Earlier',
    'demo-case-for-shorter-stronger-essays',
    'opinion', 'Editorial',
    'Readers do not abandon thoughtful work because it is serious. They leave when a writer repeats the point three extra times out of politeness.',
    '<p>Respecting a reader''s afternoon is the highest form of editorial generosity. Once an essay has landed its core truth, clearing the table swiftly lets the idea echo.</p>',
    '/images/writing-desk.jpg', false, true, now() - interval '6 days', 3, array['Opinion','editorial']
  ),
  (
    'The Long Walk From the Tunnel: Inside a Fighter''s Final Three Minutes',
    'demo-combat-sports-psychology-walkout',
    'sports', 'UFC',
    'Before a single punch is thrown, the contest plays out in breathing patterns, eye contact, and the eerie tunnel roar of fifteen thousand strangers.',
    '<p>Fight week ends in noise, yet the walkout itself is strangely solitary. Veterans look around the rafters, exhale slowly, and let their heartbeat drop below the tempo of the crowd.</p>',
    '/images/work-sports.jpg', true, true, now() - interval '7 days', 5, array['UFC','combat sports']
  ),
  (
    'Eight Episodes and Goodbye: Why Limited Series Stay With Us Longer',
    'demo-why-limited-series-win-memory',
    'entertainment', 'Web Series',
    'A story that knows its ending on page one writes differently—every scene carries momentum instead of stretching to earn a renewal.',
    '<p>A tight limited series treats television like a novel: a clear beginning, a middle that deepens character, and a final frame that earns the quiet.</p>',
    '/images/work-screen.jpg', false, true, now() - interval '8 days', 4, array['Web Series','TV']
  ),
  (
    'Albums Built for Midnight Trains and Unhurried Rain',
    'demo-late-night-albums-and-rain-walks',
    'culture', 'Music',
    'Some records are engineered for playlists; others feel like private rooms you return to whenever the season turns cooler.',
    '<p>The tracks that stay in rotation for years rarely announce themselves with a giant chorus. Listening front to back without skipping feels like a small rebellion against hurry.</p>',
    '/images/desk-alt.jpg', false, true, now() - interval '9 days', 3, array['Music','essays']
  ),
  (
    'Design Matters: How Clear Information Builds Public Trust',
    'demo-how-ballot-design-shapes-participation',
    'politics', 'Policy',
    'Plain language, readable timelines, and transparent summaries do more for civic confidence than another glossy campaign banner.',
    '<p>Clarity is not dumbing down a complex issue—it is proving that institutions want citizens to understand the trade-offs.</p>',
    '/images/work-manuscript.jpg', false, true, now() - interval '10 days', 4, array['Policy']
  ),
  (
    'Half-Court Chess: Why Playoff Basketball Feels Like a Different Sport',
    'demo-rebuilding-patience-in-nba-playoffs',
    'sports', 'NBA',
    'By Game 4 of a seven-game series, every decoy is familiar and every possession turns on a single stubborn adjustment.',
    '<p>Regular-season pace dazzles; playoff familiarity exposes habits. Coaches trade tiny counter-punches from night to night.</p>',
    '/images/work-sports.jpg', false, true, now() - interval '11 days', 4, array['NBA','playoffs']
  ),
  (
    'On Books That Feel Less Like Lectures and More Like Late Conversations',
    'demo-books-that-feel-like-conversations',
    'culture', 'Books',
    'The essays we lend to friends are seldom the grandest volumes on the shelf. They are the ones with pencilled stars in the margins.',
    '<p>Great nonfiction writers never tower above the reader. They sit across the table, slide a clipping over, and say: look at this detail I stumbled across.</p>',
    '/images/writing-desk.jpg', false, true, now() - interval '12 days', 3, array['Books']
  ),
  (
    'When the Score Speaks Before the Characters Do',
    'demo-soundtracks-that-steal-the-scene',
    'entertainment', 'Movies',
    'From a lone cello cue to a needle drop timed to a glance, movie music often carries the memory long after we forget the plot.',
    '<p>Mute a classic scene and half its tension vanishes immediately. Composers work like invisible actors shading every frame.</p>',
    '/images/work-screen.jpg', false, true, now() - interval '13 days', 4, array['Movies','soundtrack']
  ),
  (
    'The Missing Ingredient in Modern Commentary: Saying "I Was Wrong"',
    'demo-why-commentary-needs-humility',
    'opinion', 'Commentary',
    'Admitting a prediction missed the mark rarely weakens a writer''s voice. More often, it is the quickest way to prove you are still paying attention.',
    '<p>A column that revisits its own assumptions earns a kind of trust shouting can never buy.</p>',
    '/images/desk-alt.jpg', false, true, now() - interval '14 days', 3, array['Opinion']
  ),
  (
    'Stepping Away From the Ticker to Hear What Voters Actually Say',
    'demo-elections-beyond-the-headline-ticker',
    'politics', 'Elections',
    'Polling dashboards measure momentum in percentages, but five unhurried conversations at a tea stall often explain the shift first.',
    '<p>Numbers tell us how far the needle moved; voices tell us why. Listening without interrupting remains the most reliable reporting tool we have.</p>',
    '/images/work-manuscript.jpg', false, true, now() - interval '15 days', 4, array['Elections']
  )
on conflict (slug) do nothing;
