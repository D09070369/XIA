import 'dotenv/config';

export const PORT = process.env.PORT || 4000;
export const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
export const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'llama3.1';
export const UPLOAD_PATH = process.env.UPLOAD_PATH || './uploads';
