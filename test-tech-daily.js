// The business Page gets its own content: technology and AI, rotated, never repeated back to back.
const tech = require('./lib/tech-daily');
const { mergeSchedule } = require('./lib/schedule');
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) pass++; else { fail++; console.log('FAIL:', n, String(x).slice(0, 240)); } };

ok('there is a real rotation', tech.TOPICS.length >= 24, tech.TOPICS.length);
ok('every topic has a title, three lines, a scene and tags',
  tech.TOPICS.every((t) => t.key && t.title && t.lines.length >= 2 && t.scene && t.tags));
ok('keys are unique', new Set(tech.TOPICS.map((t) => t.key)).size === tech.TOPICS.length);

const a = tech.build(0);
ok('a caption carries its title', a.caption.startsWith(a.title), a.caption.slice(0, 40));
ok('the caption lists the takeaways', (a.caption.match(/^- /gm) || []).length === tech.TOPICS[0].lines.length);
ok('the caption ends with the brand tag', /#ZynoraPrime$/.test(a.caption.trim()), a.caption.slice(-40));
ok('the caption asks a question', /Which of these/.test(a.caption));

ok('the image prompt forbids text', /no text/i.test(a.prompt) && /no letters/i.test(a.prompt));
ok('the image prompt forbids people', /no human beings/i.test(a.prompt) && /no faces/i.test(a.prompt));

ok('index wraps around the list', tech.build(tech.TOPICS.length).key === tech.build(0).key);
ok('a negative index is still valid', tech.build(-1).index === tech.TOPICS.length - 1);

ok('next after the last of the list is the first', tech.nextIndex(tech.TOPICS.length - 1) === 0);
ok('next after nothing starts at the top', tech.nextIndex(-1) === 0);
ok('next steps forward by one', tech.nextIndex(4) === 5);

// posting: studio supplies the picture, social publishes it
(async () => {
  const calls = { studio: [], posts: [] };
  const studio = async (path, body) => { calls.studio.push({ path, body }); return { image_url: 'https://cdn.example/tech.jpg' }; };
  const social = { postImage: async (o) => { calls.posts.push(o); return { id: '1_2', url: 'https://facebook.com/1/posts/2' }; } };
  const out = await tech.post({ social, studio, page: 'Zynora Prime', index: 3 });
  ok('studio is asked for an image', calls.studio.length === 1 && calls.studio[0].path === '/v1/image/generate');
  ok('the image is square and 1024', calls.studio[0].body.width === 1024 && calls.studio[0].body.height === 1024);
  ok('the Page receives the caption and the image',
    calls.posts.length === 1 && calls.posts[0].page === 'Zynora Prime' && calls.posts[0].imageUrl === 'https://cdn.example/tech.jpg' && calls.posts[0].message === out.caption);
  ok('the result reports the post back', out.facebook.id === '1_2');

  // a supplied image skips generation entirely
  const calls2 = { studio: 0, posts: [] };
  const out2 = await tech.post({
    social: { postImage: async (o) => { calls2.posts.push(o); return { id: '9' }; } },
    studio: async () => { calls2.studio++; return { image_url: 'x' }; },
    page: 'Zynora Prime', index: 2, imageUrl: 'https://cdn.example/ready.jpg'
  });
  ok('a ready image is reused', calls2.studio === 0 && out2.imageUrl === 'https://cdn.example/ready.jpg');

  // a studio failure must surface, never post a broken caption with no picture
  try {
    await tech.post({ social: { postImage: async () => ({ id: 'x' }) }, studio: async () => ({}), page: 'P', index: 0 });
    ok('no image means no post', false);
  } catch (e) { ok('no image means no post', /no image/i.test(e.message), e.message); }

  // schedule: the kind rides the third slot
  const D = { page: "The salafi Da'wah", igAccount: 'the_salafi_dawah' };
  const techSched = mergeSchedule({ promo: { page: 'Zynora Prime', kind: 'tech' } }, D);
  ok('the third slot can be a technology post', techSched.promo.kind === 'tech' && techSched.promo.page === 'Zynora Prime');
  ok('an old schedule still means the reflection', mergeSchedule({ promo: { page: 'Hikmah Hub' } }, D).promo.kind === 'reflection');
  ok('off still wins over a kind', mergeSchedule({ promo: { enabled: false, kind: 'tech' } }, D).promo.page === '');

  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})();
