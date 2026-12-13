import fs from 'node:fs';
import path from 'node:path';
import type { CurriculumData, GlossaryEntry, ReferenceTableEntry } from '../src/types/curriculum.ts';

const GEN_DIR = path.resolve(import.meta.dirname, '..', 'src', 'data', 'generated');

const curriculum: CurriculumData = JSON.parse(fs.readFileSync(path.join(GEN_DIR, 'curriculum.json'), 'utf-8'));
const glossary: GlossaryEntry[] = JSON.parse(fs.readFileSync(path.join(GEN_DIR, 'glossary.json'), 'utf-8'));
const tables: ReferenceTableEntry[] = JSON.parse(fs.readFileSync(path.join(GEN_DIR, 'tables.json'), 'utf-8'));

const EXPECTED_SCREENS = [9, 29, 22, 23, 25];
let failed = false;

console.log('=== Curriculum Ingestion Parity Verification ===');
curriculum.modules.forEach((mod, idx) => {
  const expected = EXPECTED_SCREENS[idx];
  const ok = mod.screens.length === expected;
  if (!ok) failed = true;
  const emptyScreens = mod.screens.filter((s) => s.blocks.length === 0);
  if (emptyScreens.length > 0) failed = true;
  console.log(
    `  ${mod.shortLabel} (${mod.title}): ${mod.screens.length}/${expected} screens | ${mod.clusters.length} clusters | emptyBlocks=${emptyScreens.length} ${ok ? 'OK' : 'FAIL'}`
  );
});

console.log(`  Total Screens: ${curriculum.totalScreens} (expected 108)`);
console.log(`  Total Tables:  ${tables.length} (expected 36)`);
console.log(`  Total Glossary Terms: ${glossary.length}`);

if (curriculum.totalScreens !== 108 || tables.length !== 36 || failed) {
  console.error('PARITY CHECK FAILED!');
  process.exit(1);
}
console.log('ALL PARITY CHECKS PASSED!');
