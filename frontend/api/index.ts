export const config = {
  api: {
    bodyParser: false,
  },
};

export { handleRequest as default } from '../server/handler.js';
