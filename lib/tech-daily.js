// Zynora Prime is a business Page, not a dawah Page. It should talk about technology, AI and
// the practical side of running a small business online.
//
// Nothing here is composed by a model at send time: a curated rotation means a provider outage
// cannot produce a blank or invented post, and the same index always yields the same words.
// Images come from Studio and are deliberately text-free and people-free, so a typo in a
// generated image can never end up on the Page.

const TOPICS = [
  { key: 'agents', title: 'AI agents, plainly', lines: ['An agent is a program that can take a goal, use tools, and come back with the finished work.', 'The useful ones are narrow: answer the inbox, draft the invoice, check the stock.', 'Ask any tool: what exactly does it finish without me?'], scene: 'a small desk with a laptop glowing, network lines rising from the screen like a constellation, dark teal and gold palette', tags: '#AI #Automation #SmallBusiness' },
  { key: 'whatsapp', title: 'WhatsApp is your shopfront', lines: ['Most customers in Ghana will message before they ever visit a website.', 'A quick, polite reply in minutes closes more sales than a redesign does.', 'Automate the first answer, keep the human for the decision.'], scene: 'a smartphone on a wooden counter with a glowing chat bubble above it, warm gold light, dark background', tags: '#WhatsApp #CustomerService #Ghana' },
  { key: 'speed', title: 'Slow sites lose money', lines: ['A page that takes four seconds to load loses roughly a quarter of its visitors.', 'Compress images before anything else; it is the cheapest speed win there is.', 'Test on a mid-range phone on mobile data, not on your laptop.'], scene: 'a speedometer fused with a web browser window, motion blur, dark teal and gold', tags: '#WebPerformance #SEO #Business' },
  { key: 'prompts', title: 'Better prompts, better output', lines: ['Say who the answer is for, what it must include, and how long it should be.', 'Give one example of the output you liked last time.', 'Ask for the draft, then edit; never publish the first answer untouched.'], scene: 'a fountain pen writing glowing lines of code on paper, dark desk, gold ink', tags: '#AI #Productivity #PromptEngineering' },
  { key: 'backups', title: 'Back up like you mean it', lines: ['A backup you have never restored is a hope, not a backup.', 'Keep one copy off the machine and one off the cloud account you use daily.', 'Test the restore once a quarter; it takes ten minutes and saves a week.'], scene: 'two external drives and a cloud icon with a shield, dark teal, gold accents', tags: '#Backup #Security #IT' },
  { key: 'phishing', title: 'The message that costs the most', lines: ['Urgency plus a link is the whole trick: "your account will close today".', 'Check the sender address, not the display name.', 'Payments change requests get a phone call, always.'], scene: 'a hook hovering over an email envelope, warning glow, dark palette with gold', tags: '#CyberSecurity #Fraud #Business' },
  { key: 'design', title: 'Design is trust', lines: ['Clean spacing, one font, one accent colour: that is most of it.', 'Your logo does not need five effects; it needs to survive being 32 pixels wide.', 'Consistency across posts beats a new style every week.'], scene: 'a designer grid with a single gold circle and clean geometric shapes on deep teal', tags: '#Design #Branding #Creative' },
  { key: 'ai-images', title: 'AI images that look intentional', lines: ['Describe the light, the surface and the palette, not just the subject.', 'Ask for no text in the image; generated lettering is where it usually breaks.', 'Keep a house style so your feed reads as one brand.'], scene: 'a camera aperture blending into geometric pattern, studio light, teal and gold', tags: '#AIImage #Design #Content' },
  { key: 'payments', title: 'Getting paid without friction', lines: ['Every extra step in checkout is a customer you lose.', 'Show the total, including fees, before the final tap.', 'Send the receipt automatically; it reduces "did it go through?" messages.'], scene: 'a card terminal with a glowing check mark, dark surface, gold light', tags: '#Payments #Fintech #Ghana' },
  { key: 'data', title: 'Your data is an asset', lines: ['Customer names, orders and dates are worth more than the design of your shop.', 'Keep them in one place you can export.', 'Ask permission before you message people for marketing.'], scene: 'glowing data columns rising like a city skyline, deep teal, gold highlights', tags: '#Data #Marketing #Privacy' },
  { key: 'automation', title: 'Automate the boring third', lines: ['List what you did yesterday; a third of it repeats every day.', 'Automate the repeat, keep the judgment for yourself.', 'Start with one task, not a system.'], scene: 'interlocking gears made of light above a desk, dark teal and gold', tags: '#Automation #Productivity #Tech' },
  { key: 'security', title: 'Two steps, one hour saved', lines: ['Two-factor authentication on email first, because email resets everything else.', 'Use a password manager; reuse is how one breach becomes five.', 'Remove admin access from accounts that no longer need it.'], scene: 'a padlock formed of circuit traces, deep teal, gold edge light', tags: '#Security #2FA #Business' },
  { key: 'hardware', title: 'Buying a laptop for real work', lines: ['Memory before processor: 16GB changes how a machine feels.', 'An SSD is the difference between waiting and working.', 'Spend on the screen if you edit photos or video.'], scene: 'an open laptop on a dark desk, technical blueprint lines, gold accents', tags: '#Hardware #TechTips #Productivity' },
  { key: 'content', title: 'A week of posts in one hour', lines: ['Pick four themes you can speak about without research.', 'Write one line of value and one question per post.', 'Batch the images, schedule the week, answer comments live.'], scene: 'a calendar grid with glowing squares and a single gold marker', tags: '#ContentStrategy #SocialMedia #Marketing' },
  { key: 'ai-limits', title: 'Where AI still fails', lines: ['It states confident nonsense about your own prices and stock.', 'It cannot know what happened in your shop today unless you tell it.', 'Verify numbers, names and quotations; keep a human on the publish button.'], scene: 'a glowing question mark made of particles above a keyboard, dark teal, gold', tags: '#AI #ResponsibleAI #Tech' },
  { key: 'seo', title: 'Being found locally', lines: ['Your business name, address and phone must match everywhere they appear.', 'Google Business Profile is the highest-value free listing in Ghana.', 'Ask three customers a month for a review; volume beats polish.'], scene: 'a map pin glowing over a stylised city grid, deep teal, gold light', tags: '#SEO #LocalBusiness #Ghana' },
  { key: 'cloud', title: 'Cloud, in one paragraph', lines: ['Renting a server beats owning one until your usage is predictable.', 'Serverless suits spiky work: posting, reports, notifications.', 'Watch the bill monthly; unused services are the usual culprit.'], scene: 'layered glowing cloud shapes above circuit lines, teal and gold', tags: '#Cloud #DevOps #Tech' },
  { key: 'email', title: 'Email still converts', lines: ['A list you own beats an algorithm you rent.', 'One clear ask per email, one link.', 'Send from a domain you control, with SPF and DKIM set.'], scene: 'an envelope of light above a dark desk, gold seal, teal background', tags: '#EmailMarketing #Business #Tech' },
  { key: 'video', title: 'Short video, small effort', lines: ['A still image with slow motion beats a bad talking-head clip.', 'Caption everything; most people watch muted.', 'One idea per clip, six to twelve seconds.'], scene: 'a film clapperboard and play symbol glowing on dark teal with gold rim light', tags: '#VideoMarketing #Content #AI' },
  { key: 'support', title: 'Answer once, answer well', lines: ['Write the five questions customers ask most, and answer each in two lines.', 'Keep those answers where anyone on the team can paste them.', 'A saved answer is faster and calmer than a fresh one.'], scene: 'a tidy stack of glowing message cards, dark teal, gold accents', tags: '#CustomerSupport #Operations #Business' },
  { key: 'ai-tools', title: 'Tools worth your first hour', lines: ['A chat model for drafting, an image tool for visuals, a transcription tool for meetings.', 'Learn one properly before adding a fourth.', 'The tool is not the skill; the brief is.'], scene: 'three floating app tiles with abstract icons above a dark desk, gold light', tags: '#AITools #Productivity #Tech' },
  { key: 'uptime', title: 'Know when you go down', lines: ['A free uptime checker messages you before customers do.', 'Watch the checkout and the contact form, not just the homepage.', 'Write the "we are fixing it" post in advance.'], scene: 'a heartbeat line turning into a server rack silhouette, teal and gold', tags: '#Uptime #Monitoring #WebOps' },
  { key: 'pricing', title: 'Pricing pages that work', lines: ['Three options, the middle one recommended, the differences obvious.', 'Say what is included, not how clever the technology is.', 'Show the currency people actually pay in.'], scene: 'three stacked glowing panels of different heights, dark teal, gold edges', tags: '#Pricing #UX #Business' },
  { key: 'accessibility', title: 'Built for every customer', lines: ['Contrast and font size decide whether a customer can read your offer.', 'Alt text on images is read aloud and indexed by search.', 'Tap targets need room for a thumb, not a cursor.'], scene: 'a clean interface wireframe with large focus rings, teal and gold', tags: '#Accessibility #UX #Design' },
  { key: 'invoicing', title: 'Invoices that get paid', lines: ['Send the invoice with the delivery, not a week later.', 'Number them, date them, state the due date plainly.', 'A polite reminder at day three beats a firm one at day thirty.'], scene: 'a crisp invoice sheet with a gold seal and a pen, dark surface', tags: '#Invoicing #SmallBusiness #Finance' },
  { key: 'learning', title: 'Learning tech without drowning', lines: ['Pick one outcome: send invoices faster, answer faster, post consistently.', 'Learn only the steps that reach that outcome.', 'Ship something small weekly; tutorials are not progress.'], scene: 'an open book with glowing circuit lines rising from the pages, teal and gold', tags: '#Learning #CareerGrowth #Tech' },
  { key: 'privacy', title: 'Ask before you collect', lines: ['Collect the field you will actually use, nothing more.', 'Say plainly what you do with a phone number.', 'Deleting on request is a feature, not a favour.'], scene: 'a shield with a keyhole over a data grid, deep teal, gold light', tags: '#Privacy #DataProtection #Trust' },
  { key: 'agents-build', title: 'What we build, and why', lines: ['An assistant that answers WhatsApp, drafts posts and keeps the records straight.', 'Built on tools you can audit, not a black box.', 'The point is the hours back, not the novelty.'], scene: 'a workstation with three glowing panels and connecting light paths, teal and gold', tags: '#AgentX #AI #BuildInPublic' },
  { key: 'measure', title: 'Measure one number', lines: ['Pick the number that pays: enquiries, orders, repeat customers.', 'Everything else is a hint, not a scoreboard.', 'Review it monthly, change one thing at a time.'], scene: 'a rising line chart made of light above a dark dashboard, gold accents', tags: '#Analytics #Marketing #Business' },
  { key: 'future', title: 'What changes next year', lines: ['Assistants get cheaper and more embedded in the tools you already use.', 'Trust becomes the differentiator: who holds your data, and how it is used.', 'The businesses that win practise with small automations now.'], scene: 'a horizon line of light over a dark city of circuit towers, teal and gold', tags: '#FutureTech #AI #Business' }
];

const HASHTAG_TAIL = '#ZynoraPrime';

function build(index) {
  const i = ((Number(index) || 0) % TOPICS.length + TOPICS.length) % TOPICS.length;
  const t = TOPICS[i];
  const caption = [
    t.title,
    '',
    ...t.lines.map((l) => '- ' + l),
    '',
    'Which of these is closest to your week?',
    '',
    (t.tags ? t.tags + ' ' : '') + HASHTAG_TAIL
  ].join('\n');
  const prompt = [
    'Editorial technology illustration for a business Page, no text, no letters, no numbers,',
    'no human beings, no faces, no hands: ' + t.scene + '.',
    'Clean modern composition, soft depth of field, premium and calm, square-friendly framing.'
  ].join(' ');
  return { index: i, key: t.key, title: t.title, caption, prompt, tags: t.tags || '' };
}

// Rotation that never repeats until the whole list is used: the stored cursor is the last
// index served, so the next post is simply the one after it.
function nextIndex(lastIndex) {
  const n = Number(lastIndex);
  if (!Number.isFinite(n) || n < 0) return 0;
  return (Math.floor(n) + 1) % TOPICS.length;
}

async function image(studio, prompt) {
  const out = await studio('/v1/image/generate', { prompt, width: 1024, height: 1024 });
  const url = out && (out.image_url || out.url || out.imageUrl);
  if (!url) throw new Error('Studio returned no image for the tech post');
  return String(url);
}

async function post({ social, studio, page, index, imageUrl }) {
  const built = build(index);
  const img = imageUrl && /^https?:\/\//i.test(imageUrl) ? imageUrl : await image(studio, built.prompt);
  const fb = await social.postImage({ page, imageUrl: img, message: built.caption });
  return { ...built, imageUrl: img, facebook: fb };
}

module.exports = { TOPICS, build, nextIndex, image, post };
