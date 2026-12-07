import { readShare } from './share-data';

describe('readShare', () => {
  it('takes the card the page sends', () => {
    expect(readShare({ data: 'iVBORw0KGgo=', name: 'feen-livello-3.png', title: 'Livello 3 completato' })).toEqual({
      data: 'iVBORw0KGgo=',
      name: 'feen-livello-3.png',
      title: 'Livello 3 completato',
    });
  });
  it('refuses what is not a picture in base64', () => {
    expect(readShare(undefined)).toBeNull();
    expect(readShare({ data: '' })).toBeNull();
    expect(readShare({ data: '<script>' })).toBeNull();
  });
  it('never lets the page choose where the file goes', () => {
    expect(readShare({ data: 'AAAA', name: '../../Documents/feen-salvataggio.json' })?.name).toBe('feen.png');
  });
});
