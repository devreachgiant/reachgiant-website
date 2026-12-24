/* /assets/images/uploads/<name>: a file that is in the deploy is served as it is (preferStatic). One that isn't, such as a
   file uploaded in the admin since the last deploy, is answered by netlify/functions/live.mjs from the database, or from
   this deploy's own address. */
import live from './live.mjs';

export default (req, context) => live(req, context);

export const config = { path: '/assets/images/uploads/*', preferStatic: true };
