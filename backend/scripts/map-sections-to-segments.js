import { get, run } from '../src/config/database.js';

const amud = await get('SELECT id, gemara_segments FROM amudim WHERE id = 10700');
const segments = JSON.parse(amud.gemara_segments);

console.log('Total segments:', segments.length);
console.log('\n=== Segments ===');
segments.forEach((seg, i) => {
  const clean = seg.replace(/<[^>]*>/g, '').trim();
  const preview = clean.substring(0, 80);
  console.log(`[${i}] ${preview}...`);
});

// Map sections to segments based on text markers
const sectionMappings = [
  { section: 1, start_segment: 0, end_segment: 0 },  // Opening Question - segment 0
  { section: 2, start_segment: 1, end_segment: 2 },  // Three Opinions - segments 1-2
  { section: 3, start_segment: 3, end_segment: 3 },  // Practical Story - segment 3
  { section: 4, start_segment: 4, end_segment: 4 },  // General Principle - segment 4
  { section: 5, start_segment: 5, end_segment: 6 },  // Gemara's Question - segments 5-6
  { section: 6, start_segment: 7, end_segment: 7 },  // Continues on 2b - would be on 2b
];

console.log('\n=== Updating sections with segment indices ===');
for (const mapping of sectionMappings) {
  await run(
    'UPDATE sections SET start_segment = ?, end_segment = ? WHERE amud_id = ? AND section_number = ?',
    [mapping.start_segment, mapping.end_segment, amud.id, mapping.section]
  );
  console.log(`✅ Section ${mapping.section}: segments ${mapping.start_segment}-${mapping.end_segment}`);
}

console.log('\nDone!');
