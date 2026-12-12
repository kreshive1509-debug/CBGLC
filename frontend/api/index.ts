import { handleRequest } from '../server/handler';

export const config = {
  api: {
    bodyParser: false,
  },
};

export default handleRequest;
