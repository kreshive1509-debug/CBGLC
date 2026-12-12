export const config = {
  api: {
    bodyParser: false,
  },
};

export { handleHealthRequest as default } from '../server/handler.js';
