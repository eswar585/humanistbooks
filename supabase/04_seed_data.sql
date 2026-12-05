-- ============================================================================
-- MANAVA VIKASA VEDIKA - Initial Seed Data
-- Run this file FOURTH in Supabase SQL Editor.
-- ============================================================================

INSERT INTO public.website_settings (
  id,
  organisation_name,
  organisation_subtitle,
  logo_url,
  about_content,
  mission_statement,
  vision_statement,
  contact_email,
  contact_phone,
  contact_address,
  upi_id,
  payment_qr_code,
  payment_instructions,
  delivery_charge,
  social_links
) VALUES (
  1,
  'MANAVA VIKASA VEDIKA',
  'Centre for Humanist Literature & Knowledge',
  '',
  'MANAVA VIKASA VEDIKA is an educational and cultural organisation dedicated to nurturing rational inquiry, ethical living, and lifelong learning. Through our curated bookstore, we publish and distribute thoughtful works on humanism, social reform, philosophy, education, and literature at accessible prices.',
  'To make inspiring, well-researched literature accessible to students, educators, libraries, and thoughtful readers across India.',
  'A compassionate, enlightened society guided by reason, human dignity, and the pursuit of knowledge.',
  'contact@manavavikasavedika.org',
  '+91 98480 12345',
  'H.No. 14-2-108, Vidya Bhavan Lane, Arundelpet, Guntur – 522002, Andhra Pradesh, India',
  'manavavikasa.books@sbi',
  '/assets/sample-upi-qr.svg',
  'Scan the QR code or use the UPI ID above in any UPI app (Google Pay, PhonePe, Paytm, BHIM). Pay the exact total amount, then enter your 12-digit UPI Transaction / UTR Reference Number and upload a clear screenshot of the completed payment.',
  50,
  '{"facebook":"https://facebook.com/manavavikasavedika","instagram":"https://instagram.com/manavavikasavedika","youtube":"https://youtube.com/@manavavikasavedika"}'::jsonb
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.categories (id, name, slug, description) VALUES
  ('cat-humanism', 'Humanism & Ethics', 'humanism-ethics', 'Works exploring human dignity, secular ethics, compassion, and civic responsibility.'),
  ('cat-philosophy', 'Philosophy & Rationalism', 'philosophy-rationalism', 'Critical thinking, scientific temper, and classical as well as modern philosophical thought.'),
  ('cat-social', 'Social Reform & Society', 'social-reform', 'Essays and studies on equality, community upliftment, and democratic values.'),
  ('cat-education', 'Education & Youth', 'education-youth', 'Guides on character building, lifelong learning, and mentorship for students and educators.'),
  ('cat-biographies', 'Biographies & Memoirs', 'biographies', 'Inspiring life journeys of thinkers, reformers, educators, and humanitarians.'),
  ('cat-culture', 'Literature & Culture', 'literature-culture', 'Thoughtful essays, translations, and reflections on Indian literary heritage.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.books (
  id, title, author, price, category, stock, available, published, featured, recently_added, archived,
  cover_image, short_description, description, pages, language, isbn, created_at
) VALUES
  (
    'book-001', 'Foundations of Humanist Thought', 'Dr. Narasimha Rao', 320, 'Humanism & Ethics',
    28, TRUE, TRUE, TRUE, FALSE, FALSE, '/covers/foundations-humanist.svg',
    'An accessible introduction to secular humanism, moral reasoning, and community well-being.',
    'Foundations of Humanist Thought examines how empathy, reason, and civic responsibility form the bedrock of a compassionate society. Written in clear, engaging prose, Dr. Narasimha Rao traces ethical traditions across cultures and demonstrates how humanist principles guide everyday decisions, education, and public life.',
    248, 'English', '978-81-94012-01-4', '2026-06-15T10:00:00Z'
  ),
  (
    'book-002', 'Reason, Inquiry & Progress', 'Prof. Lakshmi Kantham', 280, 'Philosophy & Rationalism',
    19, TRUE, TRUE, TRUE, FALSE, FALSE, '/covers/reason-inquiry.svg',
    'Essays celebrating scientific temper, open questioning, and evidence-based understanding.',
    'In a rapidly changing world, cultivating a questioning mind is essential. Prof. Lakshmi Kantham brings together twelve carefully structured essays on logic, skepticism, and the courage to verify claims before accepting them. Ideal for students, educators, and lifelong learners.',
    210, 'English', '978-81-94012-02-1', '2026-07-02T10:00:00Z'
  ),
  (
    'book-003', 'Voices of Social Awakening', 'S. Venkateswarlu', 390, 'Social Reform & Society',
    14, TRUE, TRUE, TRUE, TRUE, FALSE, '/covers/voices-awakening.svg',
    'A compelling chronicle of grassroots social reformers who championed dignity and equality.',
    'Voices of Social Awakening documents nineteenth- and twentieth-century reform movements across South India. Drawing from archival speeches, letters, and periodicals, this volume highlights how ordinary citizens challenged superstition and built inclusive educational institutions.',
    312, 'English', '978-81-94012-03-8', '2026-10-12T10:00:00Z'
  ),
  (
    'book-004', 'Educating the Whole Mind', 'Anuradha Deshmukh', 250, 'Education & Youth',
    34, TRUE, TRUE, FALSE, TRUE, FALSE, '/covers/educating-mind.svg',
    'Practical perspectives on nurturing curiosity, ethical character, and critical reading in schools.',
    'Written for teachers, parents, and university students, Educating the Whole Mind moves beyond rote memorization to explore Socratic dialogue, library-centered learning, and emotional maturity. Includes practical discussion prompts at the end of every chapter.',
    192, 'English', '978-81-94012-04-5', '2026-11-01T10:00:00Z'
  ),
  (
    'book-005', 'Lives of Quiet Courage', 'K. Satyanarayana', 350, 'Biographies & Memoirs',
    12, TRUE, TRUE, TRUE, FALSE, FALSE, '/covers/lives-courage.svg',
    'Portraits of educators, physicians, and thinkers who dedicated their lives to public service.',
    'Lives of Quiet Courage profiles eight remarkable individuals whose selfless work transformed rural literacy, community health, and women’s empowerment. A deeply moving reminder of what steady integrity can achieve over a lifetime.',
    276, 'English', '978-81-94012-05-2', '2026-08-19T10:00:00Z'
  ),
  (
    'book-006', 'The Ethical Citizen', 'Dr. Ramesh Babu', 220, 'Humanism & Ethics',
    42, TRUE, TRUE, FALSE, TRUE, FALSE, '/covers/ethical-citizen.svg',
    'Reflections on civic honesty, constitutional morality, and constructive community action.',
    'What does it mean to be an active, ethical citizen in a modern democracy? Dr. Ramesh Babu offers concise chapters on constitutional values, public accountability, environmental stewardship, and neighbourly solidarity.',
    176, 'English', '978-81-94012-06-9', '2026-11-18T10:00:00Z'
  ),
  (
    'book-007', 'Letters to a Young Thinker', 'Meenakshi Sundaram', 195, 'Education & Youth',
    25, TRUE, TRUE, FALSE, TRUE, FALSE, '/covers/letters-thinker.svg',
    'Twenty-four thoughtful letters guiding young readers toward clarity, discipline, and purpose.',
    'Structured as warm, mentor-to-student correspondence, Letters to a Young Thinker addresses choosing meaningful work, handling doubt, reading deeply, and cultivating intellectual humility.',
    164, 'English', '978-81-94012-07-6', '2026-11-26T10:00:00Z'
  ),
  (
    'book-008', 'Rivers of Telugu Literary Heritage', 'Dr. Padmavathi Devi', 450, 'Literature & Culture',
    9, TRUE, TRUE, FALSE, FALSE, FALSE, '/covers/literary-heritage.svg',
    'An anthology of translated essays and poetry celebrating humanist themes in Telugu literature.',
    'Spanning centuries of poetic and prose traditions, this curated volume introduces English readers to humanist ideals, social critique, and lyrical beauty in classical and modern Telugu letters.',
    344, 'English / Telugu', '978-81-94012-08-3', '2026-09-04T10:00:00Z'
  ),
  (
    'book-009', 'Dialogue & Democracy', 'Prof. Raghavendra Prasad', 310, 'Social Reform & Society',
    0, FALSE, TRUE, FALSE, FALSE, FALSE, '/covers/dialogue-democracy.svg',
    'Why respectful public debate and free libraries sustain healthy democratic institutions.',
    'Currently awaiting reprint. Dialogue & Democracy traces the role of community reading rooms, public lectures, and civic associations in strengthening grassroots democracy.',
    230, 'English', '978-81-94012-09-0', '2026-05-10T10:00:00Z'
  ),
  (
    'book-010', 'A Primer on Critical Logic', 'V. Suryanarayana', 240, 'Philosophy & Rationalism',
    16, TRUE, FALSE, FALSE, FALSE, FALSE, '/covers/critical-logic.svg',
    'Draft edition: Identifying fallacies, evaluating arguments, and sharpening analytical writing.',
    'A practical workbook for college students and reading circles on recognizing everyday reasoning errors and constructing clear, fair arguments. Currently unpublished in the public catalogue while under editorial review.',
    184, 'English', '978-81-94012-10-6', '2026-12-01T10:00:00Z'
  )
ON CONFLICT (id) DO NOTHING;
