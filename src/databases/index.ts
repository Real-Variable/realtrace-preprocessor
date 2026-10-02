import { DB_HOST, DB_PORT, DB_DATABASE, USER_NAME, PASSWORD } from '../config/index';

export const dbConnection = {
  url: `mongodb://${USER_NAME}:${PASSWORD}@${DB_HOST}:${DB_PORT}/${DB_DATABASE}?authSource=admin`,
  options: {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  },
};

///