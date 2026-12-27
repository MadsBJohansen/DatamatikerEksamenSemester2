// sql-asm er sql.js uden .wasm-fil, så alt kan ligge i én HTML-fil og virke offline.
import initSqlJs from 'sql.js/dist/sql-asm.js';
import { App } from './app/App';
import './styles/theme.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/progress-line.css';
import './styles/editor.css';
import './styles/home.css';
import './styles/quiz.css';
import './styles/flashcards.css';
import './styles/schema.css';

const app = new App();
initSqlJs().then(sql => app.ready(sql), err => app.failed(err));
