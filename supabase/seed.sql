-- Seed course: Workplace Communication
-- Definitions are original SkillForge wording, not copied from a third-party course.
insert into public.courses (id, slug, title, description, status, pass_mark, certificate_enabled)
values (
  '11111111-1111-1111-1111-111111111111',
  'workplace-communication',
  'Workplace Communication',
  'Master the vocabulary of clear, professional communication: feedback, meetings, visuals, remote work and job applications.',
  'published',
  80,
  true
)
on conflict (id) do update set
  slug = excluded.slug,
  title = excluded.title,
  description = excluded.description,
  status = excluded.status,
  pass_mark = excluded.pass_mark,
  certificate_enabled = excluded.certificate_enabled;

insert into public.terms (course_id, term, definition, sort_order, crossword_eligible) values
('11111111-1111-1111-1111-111111111111', 'Accessibility', 'Designing messages, documents and interfaces so people with disabilities can receive and understand them.', 1, false),
('11111111-1111-1111-1111-111111111111', 'Active Listening', 'Giving a speaker full attention and confirming what you heard before replying.', 2, false),
('11111111-1111-1111-1111-111111111111', 'Agenda', 'A written list of the topics a meeting will cover and the order they will be discussed.', 3, true),
('11111111-1111-1111-1111-111111111111', 'Attire', 'The clothing a communicator wears; it should suit the audience, message and setting.', 4, false),
('11111111-1111-1111-1111-111111111111', 'Attribution', 'Crediting the person or source that created information you reuse.', 5, true),
('11111111-1111-1111-1111-111111111111', 'Bar Chart', 'A chart that compares categories with horizontal bars.', 6, false),
('11111111-1111-1111-1111-111111111111', 'Body Language', 'Posture, gestures and facial expressions that send a message without words.', 7, false),
('11111111-1111-1111-1111-111111111111', 'Column Chart', 'A chart that compares categories with vertical bars.', 8, false),
('11111111-1111-1111-1111-111111111111', 'Constructive Criticism', 'Feedback that names a problem and offers a practical way to improve.', 9, false),
('11111111-1111-1111-1111-111111111111', 'Contrast', 'A design choice that makes one element stand out by differing from its surroundings.', 10, false),
('11111111-1111-1111-1111-111111111111', 'Copyright', 'Legal ownership that limits how a creative work may be copied or reused.', 11, false),
('11111111-1111-1111-1111-111111111111', 'Cover Letter', 'A short letter sent with a CV to show why you fit a particular job.', 12, false),
('11111111-1111-1111-1111-111111111111', 'Demographics', 'Audience traits such as age, education, income, gender and location.', 13, true),
('11111111-1111-1111-1111-111111111111', 'Destructive Criticism', 'Feedback delivered in a harsh way that offers no useful path forward.', 14, true),
('11111111-1111-1111-1111-111111111111', 'Direct Feedback', 'Feedback given face to face, by phone or in writing so the message is explicit.', 15, true),
('11111111-1111-1111-1111-111111111111', 'Enunciation', 'The clarity with which a speaker forms each word.', 16, false),
('11111111-1111-1111-1111-111111111111', 'Feedback', 'The response a receiver sends back after a message.', 17, true),
('11111111-1111-1111-1111-111111111111', 'Hierarchy', 'The layers of authority in an organisation, from senior leaders to front-line staff.', 18, false),
('11111111-1111-1111-1111-111111111111', 'Indirect Feedback', 'Feedback conveyed through expression, posture or tone rather than words.', 19, true),
('11111111-1111-1111-1111-111111111111', 'Inflection', 'Changes in voice pitch that add meaning or emphasis.', 20, false),
('11111111-1111-1111-1111-111111111111', 'Informative', 'A communication style focused on explaining facts clearly.', 21, false),
('11111111-1111-1111-1111-111111111111', 'Jargon', 'Specialist language that outsiders may not understand.', 22, false),
('11111111-1111-1111-1111-111111111111', 'LinkedIn', 'A professional social network for profiles, jobs and industry connections.', 23, false),
('11111111-1111-1111-1111-111111111111', 'Meeting Minutes', 'A written summary of decisions and actions from a meeting.', 24, true),
('11111111-1111-1111-1111-111111111111', 'Motivational', 'A communication style that encourages an audience to act.', 25, true),
('11111111-1111-1111-1111-111111111111', 'Noise', 'Anything that interferes with a message reaching or being understood by the receiver.', 26, false),
('11111111-1111-1111-1111-111111111111', 'Nonverbal Communication', 'Messages sent through tone, timing, space, appearance or body language.', 27, false),
('11111111-1111-1111-1111-111111111111', 'Outline', 'A short list of the main points a message will cover.', 28, false),
('11111111-1111-1111-1111-111111111111', 'Persuasive', 'A communication style that aims to change what an audience thinks or does.', 29, true),
('11111111-1111-1111-1111-111111111111', 'Pie Chart', 'A circular chart that shows how one total divides into parts.', 30, false),
('11111111-1111-1111-1111-111111111111', 'Plagiarism', 'Presenting someone else''s words or ideas as your own.', 31, false),
('11111111-1111-1111-1111-111111111111', 'Plot Chart', 'A chart that plots individual data points, often over time.', 32, false),
('11111111-1111-1111-1111-111111111111', 'Punctual', 'Arriving at the agreed time for a meeting, interview or deadline.', 33, false),
('11111111-1111-1111-1111-111111111111', 'Receiver', 'The person or group that receives and interprets a message.', 34, false),
('11111111-1111-1111-1111-111111111111', 'Remote Communication', 'Communication between people who are not in the same physical place.', 35, true),
('11111111-1111-1111-1111-111111111111', 'Resume', 'A document that summarises your experience, skills and education for an employer.', 36, true),
('11111111-1111-1111-1111-111111111111', 'Rule of Thirds', 'A composition guideline that places key content along the lines that divide an image into thirds.', 37, true),
('11111111-1111-1111-1111-111111111111', 'Sender', 'The person or group that begins a communication.', 38, false),
('11111111-1111-1111-1111-111111111111', 'Summarize', 'To close a message by restating its main points briefly.', 39, false),
('11111111-1111-1111-1111-111111111111', 'Tone', 'The feeling or attitude a message carries, created by wording and delivery.', 40, false),
('11111111-1111-1111-1111-111111111111', 'Trademark', 'Legal protection for a symbol, logo or brand identifier.', 41, false)
on conflict (course_id, term) do update set
  definition = excluded.definition,
  sort_order = excluded.sort_order,
  crossword_eligible = excluded.crossword_eligible;
