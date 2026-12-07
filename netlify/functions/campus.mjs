import {getStore, getDeployStore} from '@netlify/blobs';
import {getJournalUser} from '../../lib/journal-identity.mjs';
import {handle, emptyBoard} from '../../lib/board.mjs';

export default async function(request, context) {
  try {
    const options = {name: 'jomcampus-pilot', consistency: 'strong'};
    const db = context.deploy.context === 'production' && context.deploy.published
      ? getStore(options)
      : getDeployStore(options);
    const key = 'utm-jb/board-v1';
    const store = {
      async read() {
        const record = await db.getWithMetadata(key, {type: 'json'});
        return {state: record?.data || emptyBoard(), etag: record?.etag || null};
      },
      async save(state, etag) {
        const condition = etag ? {onlyIfMatch: etag} : {onlyIfNew: true};
        const result = await db.setJSON(key, state, condition);
        return result.modified;
      }
    };
    const user = await getJournalUser(context.cookies.get('nf_jwt'), context.site.url || process.env.URL);
    return await handle(request, store, Date.now(), user);
  } catch {
    return Response.json({error: 'The live board is temporarily unavailable.'}, {
      status: 503, headers: {'Cache-Control': 'no-store'}
    });
  }
}
export const config = {path: ['/api/board','/api/report','/api/account/claim']};
