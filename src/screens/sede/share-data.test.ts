import { readShare } from './share-data';

describe('readShare', () => {
  it('takes the card the page sends', () => {
    expect(readShare({ data: 'iVBORw0KGgo=', name: 'feen-livello-3.png', title: 'Livello 3 completato' })).toEqual({
      data: 'iVBORw0KGgo=',
      name: 'feen-livello-3.png',
      title: 'Livello 3 completato',
      mime: 'image/png',
    });
  });
  it('takes the contract as a PDF (20/12/2026)', () => {
    expect(readShare({ data: 'JVBERi0=', name: 'feen-contratto.pdf', title: 'Contratto tra soci' })).toEqual({
      data: 'JVBERi0=',
      name: 'feen-contratto.pdf',
      title: 'Contratto tra soci',
      mime: 'application/pdf',
    });
  });
  it('refuses what is not a picture in base64', () => {
    expect(readShare(undefined)).toBeNull();
    expect(readShare({ data: '' })).toBeNull();
    expect(readShare({ data: '<script>' })).toBeNull();
  });
  it('never lets the page choose where the file goes', () => {
    expect(readShare({ data: 'AAAA', name: '../../Documents/feen-salvataggio.json' })?.name).toBe('feen.png');
    expect(readShare({ data: 'AAAA', name: 'feen-contratto.pdf.json' })?.name).toBe('feen.png');
  });
});
