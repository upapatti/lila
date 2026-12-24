import { describe, expect, it } from 'vitest';
import { buildVerses, clashes, metre, weights } from './sanskrit.ts';

// Made-up syllables, not verses: L is "क", G is "का".
const line = (p: string) => [...p].map((x) => (x === 'L' ? 'क' : 'का')).join('');

describe('syllable weights', () => {
  it('counts long vowels, clusters, anusvara and visarga as heavy', () => {
    expect(weights('ककाकि')).toBe('LGL');
    expect(weights('कक्क')).toBe('GL');
    expect(weights('कंकःक')).toBe('GGL');
    expect(weights('कृके')).toBe('LG');
  });
  it('looks across a space, and past numerals in brackets', () => {
    expect(weights('क क्क')).toBe('GL');
    expect(weights('क [२०] क')).toBe('LL');
    expect(weights('तत्')).toBe('G');
  });
});

describe('metres', () => {
  const upa = 'GGLGGLLGLGG';
  it('names a verse that fits, and says where one does not', () => {
    const l = line(upa);
    expect(metre(`${l}${l}। ${l}${l}॥`)).toEqual({ name: 'upajāti' });
    expect(metre(`${l}${line('GGLGGLGGLGG')}। ${l}${l}॥`).problem).toBe('nearest upajāti, wrong at line 2 syllable 7');
  });
  it('knows a metre whose lines differ in turn', () => {
    const odd = line('LLGLLGLGLG'), even = line('LLGGLLGLGLG');
    expect(metre(`${odd}${even}। ${odd}${even}॥`).name).toBe('viyoginī');
    expect(metre(`${odd}${even}। ${odd}${line('LGGGLLGLGLG')}॥`).problem).toBe('nearest viyoginī, wrong at line 4 syllable 2');
  });
  it('ignores the dot under a letter', () => expect(weights('षड़्भिः ढ़ा')).toBe('GGG'));
  it('checks the feet of an āryā', () => {
    const first = 'GGGGGGGLGLGGG', second = 'GGGGGGLLGLGGG';
    expect(metre(`${line('GG'.repeat(7) + 'G')}। ${line('GG'.repeat(5) + 'L' + 'GG' + 'G')}॥`).name).toBe('āryā');
    expect(metre(`${line(first)}। ${line(second)}॥`).name).toBeUndefined();
  });
});

describe('several stanzas under one number', () => {
  const l = line('GGLGGLLGLGG'), two = `${l}${l}। ${l}${l}॥`, long30 = line('GG'.repeat(7) + 'G'), long27 = line('GG'.repeat(5) + 'L' + 'GG' + 'G');
  it('checks each stanza, and one half stanza', () => {
    expect(metre(`${two} ${two}`).name).toBe('upajāti');
    expect(metre(`${two} ${l}${l}॥`).name).toBe('upajāti');
    expect(metre(`${long30}। ${long27}। ${long30}। ${long30}॥`).name).toBe('āryā, gīti');
    expect(metre(`${long27}। ${long30}॥`).name).toBe('udgīti');
  });
  it('still finds one wrong syllable', () => {
    const wrong = `${l}${line('GGLGGLGGLGG')}`;
    expect(metre(`${two} ${wrong}। ${l}${l}॥`).problem).toContain('no metre');
    expect(metre(`${two} ${wrong}॥`).problem).toBeDefined();
  });
});

describe('joining readings', () => {
  const v = (text: string, doubts?: string[]) => [{ entry: 1, page: 190, text, ...(doubts ? { doubts } : {}) }];
  it('finds a single different letter', () => {
    expect(clashes('क बक ग', 'क वक ग')).toEqual([{ same: true, a: 'क', b: 'क' }, { same: false, a: 'बक', b: 'वक' }, { same: true, a: 'ग', b: 'ग' }]);
  });
  it('needs a ruling for each clash and an answer for each doubt', () => {
    expect(buildVerses(v('क बक'), v('क वक', ['x']), [{ entry: 1, noMetre: 'test' }]).problems).toHaveLength(2);
    const done = buildVerses(v('क बक'), v('क वक'), [{ entry: 1, noMetre: 'test', rulings: [{ a: 'बक', b: 'वक', take: 'वक', why: 'page' }] }]);
    expect(done.problems).toEqual([]);
    expect(done.verses[0]!.text).toBe('क वक');
  });
  it('needs a ruling for a lost letter, even when both readers mark it', () => {
    expect(buildVerses(v('क *क'), v('क *क'), [{ entry: 1, noMetre: 'test' }]).problems[0]).toContain('A "*क", B "*क"');
    const done = buildVerses(v('क *क'), v('क *क'), [{ entry: 1, noMetre: 'test', rulings: [{ a: '*क', b: '*क', take: 'कक', why: 'traces' }] }]);
    expect(done.problems).toEqual([]);
  });
  it('refuses Latin letters', () => {
    expect(buildVerses(v('कa'), v('कa'), [{ entry: 1, noMetre: 'test' }]).problems[0]).toContain('not Devanagari');
  });
});
