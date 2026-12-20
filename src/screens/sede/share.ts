/**
 * The card «Condividi» leaving the phone (07/12/2026; the page draws it, prove/sede/js/card.js). The page sends the
 * picture as base64; it goes in a file of the app's cache and then to the phone: on iOS the share sheet (send it, save
 * it in Photos, print it), on Android the preview of the picture, which has its own share button (React Native's Share
 * cannot hand a file to Android). Nothing leaves without the person's touch, and nothing goes to FEEN. Since 20/12/2026
 * also the contract as a PDF (prove/sede/js/contratto.js): on iOS the same sheet (Save to Files, Print, Mail…).
 */

import { File, Paths } from 'expo-file-system';
import { Platform, Share } from 'react-native';

import { readShare, type ShareCard } from './share-data';

export { readShare };

export async function shareCard(card: ShareCard) {
  try {
    const file = new File(Paths.cache, card.name);
    if (file.exists) file.delete();
    file.create();
    file.writeSync(card.data, { encoding: 'base64' });
    if (Platform.OS === 'ios') await Share.share({ url: file.uri, title: card.title });
    else await file.preview({ title: card.title, mimeType: card.mime });
  } catch {
    // the sheet closed, or the phone could not: the preview stays open in the page
  }
}
